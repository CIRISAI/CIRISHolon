;; =====================================================================================================
;; 9x_cross5.wat -- tier S5x, the crossing: a term on a pair of molecules, and the row that lays it.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A molecule of the window is one heavy ball and two light ones. When a light ball of one molecule comes near the
;;   heavy ball of another, a little of the second molecule's cloud steps across to the first, and the two hold. This
;;   fragment says how strongly they hold, and which way each of the six balls is drawn. It reads the answer from a
;;   table of sixty places at which the hold is known. The hold fades fast with distance, so a pair reads its nearest
;;   light ball, and another one only when it is almost as near.
;;
;; WHY IT EXISTS.
;;   It is the seventh column of the molecule's law (briefs/CROSSING.md). Without it two waters hold no hydrogen bond
;;   (briefs/LAW.md, part 2). x_fit (9w_fit5.wat) forms the table in this module from solved pairs of waters, so no
;;   constant of the table is typed here. Tests T1 to T9, gate5x.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." The term is what holds them together. Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   none found that this fragment computes.
;;
;; SPEC.    engine/kernel/briefs/CROSSING.md, B4, B6 and B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/cross.rs: `x_term`, `x_read`, `x_contact`, and on `Mirror`
;;          `x_law`, `x_pair`, `x_hash`, `x_refusals`, `x_why`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $XW5     0x5400000, 64 bytes, the crossing's words: refusals i32 @0, why i32 @4, fitted i32 @8 (x_fit writes it),
;;            argmin i32 @12, the term's last sum of sizes f64 @16.
;;   $XSCR5   0x5400100, 768 bytes, the term's work: contact k at 64 k, k from 0 to 3: its vector 3 f64 @0 and its
;;            length @24 (angstrom), its weight @32, its energy under the switch @40 (hartree); x_pair's row @256, the
;;            words p0 to p5 of a row of kind 6 in bohr and hartree; the frames of x_pair's two molecules @320 and
;;            @512, 192 bytes each.
;;   $XWORK5  0x5410000, the fit's work. In a pass with a row of kind 6 its first 192 x 1,440 bytes hold a frame a
;;            molecule, molecule m's at 192 m ($x_frame has its words). No scene is live when a fit runs, a fit clears
;;            the region first, and a pass writes every frame before it reads one.
;;   Read but owned by others: $XTAB5 (9w_fit5.wat writes it): n i32 @0, c0 f64 @8, beta @16, the box lo 4 f64 @32 and
;;   rng 4 f64 @64, the tail w_n @96 and 4 f64 @104, five columns of 64 f64 from @512, the sites' four scaled
;;   coordinates and w; $XMAP5 (9y_map5x.wat): pairs i32 @0, row k at 64 + 160 k, eighteen coordinates; record 2 of
;;   $LBANK5 @672; S5's $R5; S4's exponential table $EXP4 (98_table4.wat): INV f64 @0, LN2HI @8, LN2LO @16, C2 to C5
;;   @24 to @48, 128 rows of 16 bytes from @64.
;;   Written but owned by others: the pair's scratch $SCR5, fi @0 and fj @72; row 7 of $TERM5; loff @4 of $LW5.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_fnv, $m_fnv_on. 9k_law5.wat: $l_law. Reads the bases above (00_memory).
;; CALLED BY. 99_water5.wat: $m_forces calls $x_frames and $x_term.
;; EXPORTS.   x_law, x_pair, x_hash, x_refusals, x_why.
;; CERTIFIED. engine/kernel/S5X_RESULTS.md; pins5x.json (PINS5X_SHAPE.md), pins5x.sha256; gate5x.mjs, plants5x.mjs,
;;            scripts5x.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level.
;;   The sum over the sites runs in two lanes, the even places in lane 0 and the odd in lane 1, from +0.0, and the
;;   lanes are added at the end. The contacts are read in the order k = 0 to 3, the pass's molecule i as unit A. A
;;   contact's forces enter the scratch before the weights' own. An Out pair writes no force. The loop over the sites
;;   holds no call.
;;
;; CONSTANTS.
;;   37.0    a contact whose rate times its length over the shortest's is past this is not read, e^-37 = 8.5e-17.
;;   0x1.12e0be826d695p-30 = 1e-9, the engine's floor under a length, in the length's own unit.
;;   10.0, 2.0   the crossing's cut and its band, bohr (CROSSING.md, part 3, choice 2).
;;   10.0, 15.0, 6.0, 30.0, 60.0   the switch over x from 0 to 1, 1 - 10 x^3 + 15 x^4 - 6 x^5, and its slope in x,
;;           -30 x^2 + 60 x^3 - 30 x^4 (LAW.md, B6).
;;   3.0     the slope of a cube; 2.0, 4.0, 1.0 the azimuth's own numbers, 2 un un + pb pb - 1, and its slopes.
;;   -708.0, 127, 7, 52   S4's exponential: 0.0 at the first and under; its 128 rows' mask and shift; a double's
;;           mantissa bits.
;;   0x1.800000001ff8p+52 = 1.5 x 2^52 + 1023 x 128, the exponential's shift: a whole number k under it in size adds
;;           to it exactly, and the sum's low bits hold k + 1023 x 128 (99_water5.wat has the same).
;;   448, 464, 7, 6   TERM5's row 7, its word p0, the species of a row that applies to no site pair, the kind.
;;   64, 192, 72, 160, 672   bytes of a contact, a frame, a molecule's sites and a row of the map; record 2's place.
;;   511, 127, 128, 256   x_law's mask: its nine bits, the law's seven, the crossing left out, the shortest alone.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; a molecule's own frame

;; $x_frame(p, q): the directions a contact reads of one molecule, which read that molecule's sites alone (CROSSING.md
;; B4; referee `x_contact`, its step 2). It is the referee's text for the donor and for the acceptor, formed once.
;;   p: the molecule's nine coordinates, O, H, H, each x, y, z. q: where its frame goes, 192 bytes:
;;     @0 the unit arm from H 1 to O, x, y, z, then one over that arm's length @24; @32 the same from H 2;
;;     @64 the unit bisector and one over the length of its vector v1 + v2; @96 the unit normal and one over the
;;     length of v1 x v2; @128 v1 = H 1 - O as x, y, z, x; @160 v2 = H 2 - O as x, y, z, x.
;; No result. Reads the sites. Writes the frame. A length under 1e-9 is read as 1e-9.
;; Must not break: each square's grouping (x x + y y) + z z, and one over a root, then the product.
(func $x_frame (param $p i32) (param $q i32)
  (local $ox v128) (local $oy v128) (local $oz v128) (local $hx v128) (local $hy v128) (local $hz v128)
  (local $x v128) (local $y v128) (local $z v128) (local $i v128) (local $px v128) (local $py v128) (local $pz v128)
  (local $floor v128) (local $sign v128)
  (local.set $floor (f64x2.splat (f64.const 0x1.12e0be826d695p-30)))
  (local.set $sign (v128.const i64x2 0 0x8000000000000000))  ;; a sign in lane 1 alone
  ;; the oxygen in both lanes, the two hydrogens side by side
  (local.set $ox (v128.load64_splat offset=0 (local.get $p)))
  (local.set $oy (v128.load64_splat offset=8 (local.get $p)))
  (local.set $oz (v128.load64_splat offset=16 (local.get $p)))
  (local.set $hx (v128.load64_lane offset=48 1 (local.get $p) (v128.load64_zero offset=24 (local.get $p))))
  (local.set $hy (v128.load64_lane offset=56 1 (local.get $p) (v128.load64_zero offset=32 (local.get $p))))
  (local.set $hz (v128.load64_lane offset=64 1 (local.get $p) (v128.load64_zero offset=40 (local.get $p))))
  ;; the arms a = O - H, one over each length, and the unit arms
  (local.set $x (f64x2.sub (local.get $ox) (local.get $hx)))
  (local.set $y (f64x2.sub (local.get $oy) (local.get $hy)))
  (local.set $z (f64x2.sub (local.get $oz) (local.get $hz)))
  (local.set $i
    (f64x2.div (f64x2.splat (f64.const 1.0))
      (f64x2.pmax
        (f64x2.sqrt
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
            (f64x2.mul (local.get $z) (local.get $z))))
        (local.get $floor))))
  (local.set $x (f64x2.mul (local.get $x) (local.get $i)))
  (local.set $y (f64x2.mul (local.get $y) (local.get $i)))
  (local.set $z (f64x2.mul (local.get $z) (local.get $i)))
  (v128.store offset=0 (local.get $q)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
  (v128.store offset=16 (local.get $q)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z) (local.get $i)))
  (v128.store offset=32 (local.get $q)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))
  (v128.store offset=48 (local.get $q)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z) (local.get $i)))
  ;; v1 and v2, H - O, a lane each
  (local.set $x (f64x2.sub (local.get $hx) (local.get $ox)))
  (local.set $y (f64x2.sub (local.get $hy) (local.get $oy)))
  (local.set $z (f64x2.sub (local.get $hz) (local.get $oz)))
  (v128.store offset=128 (local.get $q)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
  (v128.store offset=144 (local.get $q)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z) (local.get $x)))
  (v128.store offset=160 (local.get $q)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))
  (v128.store offset=176 (local.get $q)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z) (local.get $x)))
  ;; m = v1 x v2: an axis of it is lane 0 less lane 1 of these products, m_x = (v1y v2z) - (v1z v2y) and so on
  (local.set $px
    (f64x2.mul (local.get $y) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $z) (local.get $z))))
  (local.set $py
    (f64x2.mul (local.get $z) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $x) (local.get $x))))
  (local.set $pz
    (f64x2.mul (local.get $x) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $y) (local.get $y))))
  ;; b = v1 + v2 in lane 0 and m in lane 1, whose second product takes the other sign
  (local.set $x
    (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $px))
      (v128.xor (local.get $sign)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $px)))))
  (local.set $y
    (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $y) (local.get $py))
      (v128.xor (local.get $sign)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $y) (local.get $py)))))
  (local.set $z
    (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z) (local.get $pz))
      (v128.xor (local.get $sign)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z) (local.get $pz)))))
  (local.set $i
    (f64x2.div (f64x2.splat (f64.const 1.0))
      (f64x2.pmax
        (f64x2.sqrt
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
            (f64x2.mul (local.get $z) (local.get $z))))
        (local.get $floor))))
  (local.set $x (f64x2.mul (local.get $x) (local.get $i)))
  (local.set $y (f64x2.mul (local.get $y) (local.get $i)))
  (local.set $z (f64x2.mul (local.get $z) (local.get $i)))
  (v128.store offset=64 (local.get $q)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
  (v128.store offset=80 (local.get $q)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z) (local.get $i)))
  (v128.store offset=96 (local.get $q)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))
  (v128.store offset=112 (local.get $q)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z) (local.get $i))))

;; $x_frames(n): the frames of a pass, molecule m's at 192 m of XWORK5, m ascending below n (the pass calls it once,
;; before its pairs, where a row of kind 6 stands). A molecule under three sites has a frame that no pair reads.
;;   n: the scene's molecules, 1,440 or under. Reads R5. Writes XWORK5's first 192 n bytes.
(func $x_frames (param $n i32)
  (local $m i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (call $x_frame (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72)))
        (i32.add (global.get $XWORK5) (i32.mul (local.get $m) (i32.const 192))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $next))))

;; ---------------------------------------------------------------------------------------------
;; the term (CROSSING.md B4 and B6)

;; $x_contact(k, qi, qj, row, out) -> f64: ONE CONTACT at or inside the cut (CROSSING.md B4, B6; referee
;; `x_contact`): a hydrogen of the donor, H, against the acceptor's oxygen O_a. It forms the contact's four
;; coordinates, reads the table there, and gives each of the five sites its force.
;;   k: the contact, whose vector H - O_a, length and weight XSCR5 holds; under 2 the donor is molecule i, and k's low
;;   bit is its hydrogen. qi, qj: the frames of i and j. row: p0 of the row. out: 1 for a pair that takes no force.
;; Result: the sum of the forces' sizes, kJ/mol a angstrom, +0.0 when out.
;; Reads XSCR5, the frames, XTAB5, EXP4. Writes the contact's energy under the switch, without its weight, @40 of its
;; row (hartree); unless out, adds the forces, times the weight and the unit of energy, into SCR5.
;; Must not break: the sites' two lanes, even places and odd; the grouping of every line; an Out pair leaves before
;; the first slope.
(func $x_contact (param $k i32) (param $qi i32) (param $qj i32) (param $row i32) (param $out i32) (result f64)
  (local $c i32) (local $i i32) (local $arm i32) (local $acc i32) (local $fd i32) (local $fh i32) (local $fa i32)
  (local $p i32) (local $end i32) (local $e4 i32) (local $xi i64)
  (local $p0 f64) (local $p1 f64) (local $p2 f64) (local $p4 f64)
  (local $r f64) (local $ir f64) (local $sw f64) (local $dsw f64) (local $wd f64) (local $x f64) (local $x2 f64)
  (local $x3 f64)
  (local $uz f64) (local $az f64) (local $ia f64) (local $bz f64) (local $ib f64) (local $nz f64) (local $im f64)
  (local $cd f64) (local $pb f64) (local $un f64) (local $y0 f64) (local $shape f64) (local $kd f64) (local $q f64)
  (local $ex f64) (local $se f64) (local $fw f64) (local $f f64) (local $cr f64) (local $c1 f64) (local $c3 f64)
  (local $fb f64) (local $fn f64) (local $fbr f64) (local $fnr f64) (local $al f64) (local $ca f64) (local $co f64)
  (local $cb f64) (local $cn f64) (local $foz f64) (local $fcz f64) (local $fuz f64) (local $kbz f64) (local $knz f64)
  (local $f1z f64) (local $f2z f64) (local $fhz f64) (local $fxz f64)
  (local $u v128) (local $a v128) (local $b v128) (local $n v128) (local $t v128) (local $ysa v128) (local $ysb v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128)
  (local $d0 v128) (local $d1 v128) (local $d2 v128) (local $d3 v128) (local $sq v128) (local $kv v128)
  (local $sum v128) (local $g0 v128) (local $g1 v128) (local $g2 v128) (local $g3 v128) (local $ka v128)
  (local $kb v128)
  (local $fo v128) (local $fc v128) (local $fu v128) (local $bv v128) (local $nv v128) (local $yz v128)
  (local $zx v128) (local $f1 v128) (local $f2 v128) (local $fhv v128) (local $fx v128)
  ;; the contact's row, the donor's arm and the acceptor's frame, and the scratch of each: the donor's, its
  ;; hydrogen's in it, the acceptor's
  (local.set $c (i32.add (global.get $XSCR5) (i32.shl (local.get $k) (i32.const 6))))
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
  ;; 1. the switch (LAW.md B6), 1.0 to its start p4, and its slope in one over angstrom
  (local.set $r (f64.load offset=24 (local.get $c)))
  (local.set $sw (f64.const 1.0))
  (if (i32.eqz (f64.le (local.get $r) (local.get $p4)))
    (then
      (local.set $wd (f64.sub (f64.load offset=40 (local.get $row)) (local.get $p4)))
      (local.set $x (f64.div (f64.sub (local.get $r) (local.get $p4)) (local.get $wd)))
      (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
      (local.set $x3 (f64.mul (local.get $x2) (local.get $x)))
      (local.set $sw
        (f64.sub
          (f64.add (f64.sub (f64.const 1.0) (f64.mul (f64.const 10.0) (local.get $x3)))
            (f64.mul (f64.mul (f64.const 15.0) (local.get $x3)) (local.get $x)))
          (f64.mul (f64.mul (f64.const 6.0) (local.get $x3)) (local.get $x2))))
      (local.set $dsw
        (f64.div
          (f64.sub
            (f64.add (f64.mul (f64.const -30.0) (local.get $x2)) (f64.mul (f64.const 60.0) (local.get $x3)))
            (f64.mul (f64.mul (f64.const 30.0) (local.get $x3)) (local.get $x)))
          (local.get $wd)))))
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
  ;; 3. the four coordinates (B4): the length in bohr; cd, the cosine at the hydrogen, held in -1 to 1; pb, the
  ;; contact along the bisector; the azimuth (((2 un) un) + (pb pb)) - 1, un the contact along the normal
  (local.set $t (f64x2.mul (local.get $a) (local.get $u)))
  (local.set $cd
    (f64.neg
      (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
        (f64.mul (local.get $az) (local.get $uz)))))
  (if (f64.lt (local.get $cd) (f64.const -1.0)) (then (local.set $cd (f64.const -1.0))))
  (if (f64.gt (local.get $cd) (f64.const 1.0)) (then (local.set $cd (f64.const 1.0))))
  (local.set $t (f64x2.mul (local.get $u) (local.get $b)))
  (local.set $pb
    (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
      (f64.mul (local.get $uz) (local.get $bz))))
  (local.set $t (f64x2.mul (local.get $u) (local.get $n)))
  (local.set $un
    (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
      (f64.mul (local.get $uz) (local.get $nz))))
  (local.set $y0 (f64.mul (local.get $r) (local.get $p1)))
  ;; 4. THE TABLE. The coordinates in the box, (y - lo) / rng, two a vector
  (local.set $ysa
    (f64x2.div
      (f64x2.sub (f64x2.replace_lane 1 (f64x2.splat (local.get $y0)) (local.get $cd))
        (v128.load offset=32 (global.get $XTAB5)))
      (v128.load offset=64 (global.get $XTAB5))))
  (local.set $ysb
    (f64x2.div
      (f64x2.sub
        (f64x2.replace_lane 1 (f64x2.splat (local.get $pb))
          (f64.sub
            (f64.add (f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))
              (f64.mul (local.get $pb) (local.get $pb)))
            (f64.const 1.0)))
        (v128.load offset=48 (global.get $XTAB5)))
      (v128.load offset=80 (global.get $XTAB5))))
  (local.set $s0 (i8x16.shuffle 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 (local.get $ysa) (local.get $ysa)))
  (local.set $s1 (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $ysa) (local.get $ysa)))
  (local.set $s2 (i8x16.shuffle 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 (local.get $ysb) (local.get $ysb)))
  (local.set $s3 (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $ysb) (local.get $ysb)))
  ;; one pass: the sites at the places i and i + 1, i even, while i is under n; p is the first column's place. A site
  ;; gives w rho^3 to the sum and (w rho) d to each of the four slopes, rho its distance and d its difference. The
  ;; test stands at the end of a pass: with it at the head, V8 forms the four splats again in every pass
  (local.set $p (i32.add (global.get $XTAB5) (i32.const 512)))
  (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=0 (global.get $XTAB5)) (i32.const 3))))  ;; n
  (block $read
    (br_if $read (i32.ge_u (local.get $p) (local.get $end)))
    (loop $sites
      (local.set $d0 (f64x2.sub (local.get $s0) (v128.load offset=0 (local.get $p))))
      (local.set $d1 (f64x2.sub (local.get $s1) (v128.load offset=512 (local.get $p))))
      (local.set $d2 (f64x2.sub (local.get $s2) (v128.load offset=1024 (local.get $p))))
      (local.set $d3 (f64x2.sub (local.get $s3) (v128.load offset=1536 (local.get $p))))
      (local.set $sq
        (f64x2.add
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $d0) (local.get $d0)) (f64x2.mul (local.get $d1) (local.get $d1)))
            (f64x2.mul (local.get $d2) (local.get $d2)))
          (f64x2.mul (local.get $d3) (local.get $d3))))
      (local.set $kv (f64x2.mul (v128.load offset=2048 (local.get $p)) (f64x2.sqrt (local.get $sq))))
      (local.set $sum (f64x2.add (local.get $sum) (f64x2.mul (local.get $kv) (local.get $sq))))
      (local.set $g0 (f64x2.add (local.get $g0) (f64x2.mul (local.get $kv) (local.get $d0))))
      (local.set $g1 (f64x2.add (local.get $g1) (f64x2.mul (local.get $kv) (local.get $d1))))
      (local.set $g2 (f64x2.add (local.get $g2) (f64x2.mul (local.get $kv) (local.get $d2))))
      (local.set $g3 (f64x2.add (local.get $g3) (f64x2.mul (local.get $kv) (local.get $d3))))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br_if $sites (i32.lt_u (local.get $p) (local.get $end)))))
  ;; the tail, w_n + t1 y0 + t2 y1 + t3 y2 + t4 y3 from the left, and the depth, tail + (even + odd)
  (local.set $t (f64x2.mul (v128.load offset=104 (global.get $XTAB5)) (local.get $ysa)))
  (local.set $kv (f64x2.mul (v128.load offset=120 (global.get $XTAB5)) (local.get $ysb)))
  (local.set $shape
    (f64.add
      (f64.add
        (f64.add
          (f64.add (f64.add (f64.load offset=96 (global.get $XTAB5)) (f64x2.extract_lane 0 (local.get $t)))
            (f64x2.extract_lane 1 (local.get $t)))
          (f64x2.extract_lane 0 (local.get $kv)))
        (f64x2.extract_lane 1 (local.get $kv)))
      (f64.add (f64x2.extract_lane 0 (local.get $sum)) (f64x2.extract_lane 1 (local.get $sum)))))
  ;; 5. ex = e^-(p2 y0), S4's lines ($l_exp, 9k_law5.wat), 0.0 at -708.0 and under; the energy -(sw (shape ex))
  (local.set $x (f64.neg (f64.mul (local.get $p2) (local.get $y0))))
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
  (local.set $se (f64.mul (local.get $shape) (local.get $ex)))
  (f64.store offset=40 (local.get $c) (f64.neg (f64.mul (local.get $sw) (local.get $se))))  ;; the contact's energy
  (if (local.get $out) (then (return (f64.const 0.0))))
  ;; 6. the force along each coordinate: ka and kb hold the spline's slopes on the four, (t + 3 (even + odd)) / rng;
  ;; f is the weight, the unit of energy, the switch and the exponential; on the length stand also the exponential's
  ;; own slope and the switch's
  (local.set $ka
    (f64x2.div
      (f64x2.add (v128.load offset=104 (global.get $XTAB5))
        (f64x2.mul (f64x2.splat (f64.const 3.0))
          (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $g0) (local.get $g1))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $g0) (local.get $g1)))))
      (v128.load offset=64 (global.get $XTAB5))))
  (local.set $kb
    (f64x2.div
      (f64x2.add (v128.load offset=120 (global.get $XTAB5))
        (f64x2.mul (f64x2.splat (f64.const 3.0))
          (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $g2) (local.get $g3))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $g2) (local.get $g3)))))
      (v128.load offset=80 (global.get $XTAB5))))
  (local.set $fw (f64.mul (local.get $p0) (f64.load offset=32 (local.get $c))))
  (local.set $f (f64.mul (f64.mul (local.get $fw) (local.get $sw)) (local.get $ex)))
  (local.set $cr
    (f64.add
      (f64.mul (f64.mul (local.get $f) (local.get $p1))
        (f64.sub (f64x2.extract_lane 0 (local.get $ka)) (f64.mul (local.get $p2) (local.get $shape))))
      (f64.mul (f64.mul (local.get $fw) (local.get $dsw)) (local.get $se))))
  (local.set $c1 (f64.mul (local.get $f) (f64x2.extract_lane 1 (local.get $ka))))
  (local.set $c3 (f64.mul (local.get $f) (f64x2.extract_lane 1 (local.get $kb))))
  ;; the azimuth's part goes to the cosine on the bisector and to the one on the normal
  (local.set $fb
    (f64.add (f64.mul (local.get $f) (f64x2.extract_lane 0 (local.get $kb)))
      (f64.mul (f64.mul (f64.const 2.0) (local.get $pb)) (local.get $c3))))
  (local.set $fn (f64.mul (f64.mul (f64.const 4.0) (local.get $un)) (local.get $c3)))
  ;; 7. the parts, each a force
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
  (local.set $t (f64x2.splat (local.get $cd)))
  (local.set $fo
    (f64x2.mul (f64x2.add (local.get $u) (f64x2.mul (local.get $a) (local.get $t))) (f64x2.splat (local.get $ca))))
  (local.set $foz (f64.mul (f64.add (local.get $uz) (f64.mul (local.get $az) (local.get $cd))) (local.get $ca)))
  (local.set $fc
    (f64x2.mul (f64x2.add (local.get $a) (f64x2.mul (local.get $u) (local.get $t))) (f64x2.splat (local.get $co))))
  (local.set $fcz (f64.mul (f64.add (local.get $az) (f64.mul (local.get $uz) (local.get $cd))) (local.get $co)))
  ;; bv on each hydrogen of the acceptor through its bisector, (u - b pb) cb; nv the normal's, (u - n un) cn, before
  ;; its two products, f1 = bv + (v2 x nv) and f2 = bv + (nv x v1)
  (local.set $bv
    (f64x2.mul (f64x2.sub (local.get $u) (f64x2.mul (local.get $b) (f64x2.splat (local.get $pb))))
      (f64x2.splat (local.get $cb))))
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
  ;; 8. the five sites: fh = fu - (fo + fc) on H, fx = (fc - fu) - (f1 + f2) on O_a, fo on O_d, f1 and f2 on the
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
  ;; an axis's size (((|fh| + |fx|) + |fo|) + |f1|) + |f2|, then (x + y) + z
  (local.set $t
    (f64x2.add
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.abs (local.get $fhv)) (f64x2.abs (local.get $fx))) (f64x2.abs (local.get $fo)))
        (f64x2.abs (local.get $f1)))
      (f64x2.abs (local.get $f2))))
  (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
    (f64.add
      (f64.add
        (f64.add (f64.add (f64.abs (local.get $fhz)) (f64.abs (local.get $fxz))) (f64.abs (local.get $foz)))
        (f64.abs (local.get $f1z)))
      (f64.abs (local.get $f2z)))))

;; $x_read(ra, rb, qi, qj, row, shx, shy, out) -> f64: THE CONTACTS OF A PAIR IN REACH (CROSSING.md B6; referee
;; `x_read`). Its four contacts are 0 and 1, the hydrogens of i against the oxygen of j, and 2 and 3, the hydrogens of
;; j against the oxygen of i. The shortest is read, and under the blend each other whose rate times its length over
;; the shortest's is 37.0 or under. One contact is read with weight 1 and no exponential: THE SHORT WAY.
;;   ra, rb: the sites of i and of j. qi, qj: their frames. row: p0 of the row. shx, shy: the pass's shift, angstrom;
;;   z takes none. out: 1 for a pair that takes no force.
;; Result: the pair's energy, p0 times the sum of w e over its contacts; 0.0 when the shortest is past the cut p5, and
;; a NaN comes back as it is. Reads the sites, argmin. Writes XSCR5's rows of the contacts, the sum of the forces'
;; sizes @16 of XW5, and through $x_contact SCR5.
;; Must not break: the shortest is the first on a tie; the weights and the energies are summed in the contacts' order;
;; the weights' own slope enters the scratch after every contact's force.
(func $x_read (param $ra i32) (param $rb i32) (param $qi i32) (param $qj i32) (param $row i32)
  (param $shx f64) (param $shy f64) (param $out i32) (result f64)
  (local $bits i32) (local $m i32) (local $k i32) (local $km i32) (local $c i32) (local $e4 i32) (local $xt i32)
  (local $fh i32) (local $fo i32) (local $xi i64)
  (local $rm f64) (local $p5 f64) (local $rate f64) (local $size f64) (local $x f64) (local $kd f64) (local $q f64)
  (local $w f64) (local $z f64) (local $e f64) (local $g f64) (local $fz f64)
  (local $sx v128) (local $sy v128) (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $x2 v128)
  (local $y2 v128) (local $z2 v128) (local $r0 v128) (local $r2 v128) (local $t v128) (local $floor v128)
  (local $f v128)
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
  ;; 2. the four lengths, no one under 1e-9, and the shortest, rm: each next length replaces it where it is under it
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
  (local.set $rm
    (f64x2.extract_lane 0
      (f64x2.pmin
        (f64x2.pmin
          (f64x2.pmin (local.get $r0)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $r0) (local.get $r0)))
          (local.get $r2))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $r2) (local.get $r2)))))
  ;; 3. past the cut the term is 0; a NaN takes no exponential and comes back
  (f64.store offset=16 (global.get $XW5) (f64.const 0.0))  ;; the sum of sizes
  (local.set $p5 (f64.load offset=40 (local.get $row)))
  (if (i32.eqz (f64.le (local.get $rm) (local.get $p5)))
    (then (return (select (f64.const 0.0) (local.get $rm) (f64.gt (local.get $rm) (local.get $p5))))))
  ;; the contacts' rows: the vector H - O_a and the length
  (local.set $c (global.get $XSCR5))
  (local.set $t (v128.const i64x2 0x8000000000000000 0x8000000000000000))
  (local.set $x2 (v128.xor (local.get $x2) (local.get $t)))
  (local.set $y2 (v128.xor (local.get $y2) (local.get $t)))
  (local.set $z2 (v128.xor (local.get $z2) (local.get $t)))
  (v128.store offset=0 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x0) (local.get $y0)))
  (v128.store offset=16 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z0) (local.get $r0)))
  (v128.store offset=64 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x0) (local.get $y0)))
  (v128.store offset=80 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z0) (local.get $r0)))
  (v128.store offset=128 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x2) (local.get $y2)))
  (v128.store offset=144 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z2) (local.get $r2)))
  (v128.store offset=192 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x2) (local.get $y2)))
  (v128.store offset=208 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z2) (local.get $r2)))
  ;; 4. km the shortest contact, the first at rm; bits a bit for each contact read: km, and under the blend each whose
  ;; x = rate (r - rm) is 37.0 or under
  (local.set $rate (f64.mul (f64.load offset=24 (local.get $row)) (f64.load offset=8 (local.get $row))))
  (local.set $t (f64x2.splat (local.get $rm)))
  (local.set $km
    (i32.ctz
      (i32.or (i64x2.bitmask (f64x2.eq (local.get $r0) (local.get $t)))
        (i32.shl (i64x2.bitmask (f64x2.eq (local.get $r2) (local.get $t))) (i32.const 2)))))
  (local.set $bits (i32.shl (i32.const 1) (local.get $km)))
  (if (i32.eqz (i32.load offset=12 (global.get $XW5)))  ;; argmin
    (then
      (local.set $f (f64x2.splat (local.get $rate)))
      (local.set $bits
        (i32.or (local.get $bits)
          (i32.or
            (i64x2.bitmask
              (f64x2.le
                (f64x2.mul (local.get $f) (f64x2.sub (local.get $r0) (local.get $t))) (f64x2.splat (f64.const 37.0))))
            (i32.shl
              (i64x2.bitmask
                (f64x2.le
                  (f64x2.mul (local.get $f)
                    (f64x2.sub (local.get $r2) (local.get $t))) (f64x2.splat (f64.const 37.0))))
              (i32.const 2)))))))
  ;; 5. THE SHORT WAY: one contact, of weight 1
  (if (i32.eqz (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))
    (then
      (local.set $c (i32.add (local.get $c) (i32.shl (local.get $km) (i32.const 6))))
      (f64.store offset=32 (local.get $c) (f64.const 1.0))  ;; the weight
      (f64.store offset=16 (global.get $XW5)
        (call $x_contact (local.get $km) (local.get $qi) (local.get $qj) (local.get $row) (local.get $out)))
      (return (f64.mul (f64.load offset=0 (local.get $row)) (f64.load offset=40 (local.get $c))))))
  ;; 6. the weights before their division: 1.0 for the shortest, e^-x by S4's lines for each other, and z their sum.
  ;; One pass: contact k read, ascending
  (local.set $e4 (global.get $EXP4))
  (local.set $m (local.get $bits))
  (block $weighed
    (loop $weigh
      (br_if $weighed (i32.eqz (local.get $m)))
      (local.set $k (i32.ctz (local.get $m)))
      (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
      (local.set $c (i32.add (global.get $XSCR5) (i32.shl (local.get $k) (i32.const 6))))
      (local.set $w (f64.const 1.0))
      (if (i32.ne (local.get $k) (local.get $km))
        (then
          (local.set $x
            (f64.neg (f64.mul (local.get $rate) (f64.sub (f64.load offset=24 (local.get $c)) (local.get $rm)))))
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
          (local.set $xt
            (i32.add (local.get $e4)
              (i32.shl (i32.and (i32.wrap_i64 (local.get $xi)) (i32.const 127)) (i32.const 4))))
          (local.set $w
            (f64.mul
              (f64.add (f64.load offset=64 (local.get $xt))
                (f64.add (f64.mul (f64.load offset=64 (local.get $xt)) (local.get $q))
                  (f64.load offset=72 (local.get $xt))))
              (f64.reinterpret_i64 (i64.shl (i64.shr_u (local.get $xi) (i64.const 7)) (i64.const 52)))))))
      (f64.store offset=32 (local.get $c) (local.get $w))
      (local.set $z (f64.add (local.get $z) (local.get $w)))
      (br $weigh)))
  ;; 7. e the sum of w e. One pass: contact k read, ascending: its weight over z, its energy and its force; one past
  ;; the cut has neither and keeps its weight
  (local.set $m (local.get $bits))
  (block $served
    (loop $serve
      (br_if $served (i32.eqz (local.get $m)))
      (local.set $k (i32.ctz (local.get $m)))
      (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
      (local.set $c (i32.add (global.get $XSCR5) (i32.shl (local.get $k) (i32.const 6))))
      (local.set $w (f64.div (f64.load offset=32 (local.get $c)) (local.get $z)))
      (f64.store offset=32 (local.get $c) (local.get $w))
      (f64.store offset=40 (local.get $c) (f64.const 0.0))
      (if (f64.le (f64.load offset=24 (local.get $c)) (local.get $p5))
        (then
          (local.set $size
            (f64.add (local.get $size)
              (call $x_contact (local.get $k) (local.get $qi) (local.get $qj) (local.get $row) (local.get $out))))))
      (local.set $e (f64.add (local.get $e) (f64.mul (local.get $w) (f64.load offset=40 (local.get $c)))))
      (br $serve)))
  ;; 8. unless Out, the weights' own slope along each contact, d (((g w) (e_k - e)) / r) with g = p0 rate: on its
  ;; hydrogen, and its opposite on its oxygen. One pass: contact k read, ascending
  (if (i32.eqz (local.get $out))
    (then
      (local.set $g (f64.mul (f64.load offset=0 (local.get $row)) (local.get $rate)))
      (local.set $m (local.get $bits))
      (block $sloped
        (loop $slope
          (br_if $sloped (i32.eqz (local.get $m)))
          (local.set $k (i32.ctz (local.get $m)))
          (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
          (local.set $c (i32.add (global.get $XSCR5) (i32.shl (local.get $k) (i32.const 6))))
          (local.set $q
            (f64.div
              (f64.mul (f64.mul (local.get $g) (f64.load offset=32 (local.get $c)))
                (f64.sub (f64.load offset=40 (local.get $c)) (local.get $e)))
              (f64.load offset=24 (local.get $c))))
          ;; the hydrogen of contact k at 24 + 24 k in SCR5 under 2 and at 48 + 24 k from 2 on, 96 and 120; its oxygen
          ;; is the other molecule's, at 72 and at 0
          (local.set $fh
            (i32.add (global.get $SCR5)
              (i32.add (select (i32.const 24) (i32.const 48) (i32.lt_u (local.get $k) (i32.const 2)))
                (i32.mul (local.get $k) (i32.const 24)))))
          (local.set $fo
            (i32.add (global.get $SCR5)
              (select (i32.const 72) (i32.const 0) (i32.lt_u (local.get $k) (i32.const 2)))))
          (local.set $f (f64x2.mul (v128.load offset=0 (local.get $c)) (f64x2.splat (local.get $q))))
          (local.set $fz (f64.mul (f64.load offset=16 (local.get $c)) (local.get $q)))
          (v128.store offset=0 (local.get $fh) (f64x2.add (v128.load offset=0 (local.get $fh)) (local.get $f)))
          (f64.store offset=16 (local.get $fh) (f64.add (f64.load offset=16 (local.get $fh)) (local.get $fz)))
          (v128.store offset=0 (local.get $fo) (f64x2.sub (v128.load offset=0 (local.get $fo)) (local.get $f)))
          (f64.store offset=16 (local.get $fo) (f64.sub (f64.load offset=16 (local.get $fo)) (local.get $fz)))
          (local.set $f (f64x2.abs (local.get $f)))
          (local.set $size
            (f64.add (local.get $size)
              (f64.mul (f64.const 2.0)
                (f64.add (f64.add (f64x2.extract_lane 0 (local.get $f)) (f64x2.extract_lane 1 (local.get $f)))
                  (f64.abs (local.get $fz))))))
          (br $slope)))))
  (f64.store offset=16 (global.get $XW5) (local.get $size))  ;; the sum of sizes
  (f64.mul (f64.load offset=0 (local.get $row)) (local.get $e)))

;; $x_term(ra, rb, shx, shy, out) -> f64: THE CROSSING OF A PAIR of the pass (CROSSING.md B5, B6; referee `x_term`),
;; under TERM5's row 7. The pass has made the referee's first test, on the pair test's own square: it calls for no
;; pair whose oxygens are the cut and 1.1 angstrom apart or more.
;;   ra, rb: the sites of molecules i and j in R5, each of three sites. shx, shy: the pass's shift of the pair,
;;   angstrom. out: 1 for an Out pair, whose energy alone is asked.
;; Result: the pair's energy, kJ/mol. Reads R5, TERM5's row 7, the frames ($x_frames), and what $x_read reads.
;; Writes the sum of the forces' sizes @16 of XW5, and adds the forces into SCR5 unless out.
(func $x_term (param $ra i32) (param $rb i32) (param $shx f64) (param $shy f64) (param $out i32) (result f64)
  ;; molecule m's frame is at 192 m of XWORK5 and its sites at 72 m of R5, so 8 / 3 of the one is the other
  (call $x_read (local.get $ra) (local.get $rb)
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $ra) (global.get $R5)) (i32.const 3)) (i32.const 3)))
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $rb) (global.get $R5)) (i32.const 3)) (i32.const 3)))
    (i32.add (global.get $TERM5) (i32.const 464)) (local.get $shx) (local.get $shy) (local.get $out)))

;; ---------------------------------------------------------------------------------------------
;; the calls (CROSSING.md B7)

;; $x_refuse(code) -> i32: count a refused call and keep its code (CROSSING.md B7; referee `Mirror::xrefuse`).
;;   code: 1 a live scene, 2 the map's hash, 3 a system without a pivot, all x_fit's; 4 a mask past its nine bits; 5 a
;;   row that is no pair's, or no fit.
;; Result: -1. Reads and writes refusals; writes why.
(func $x_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $XW5) (i32.add (i32.load offset=0 (global.get $XW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $XW5) (local.get $code))  ;; why
  (i32.const -1))

;; $x_law(k, off, fnv) -> i32 (export "x_law"): LAY A LAW WITH ITS CROSSING (CROSSING.md B7; referee `Mirror::x_law`).
;; It is l_law with the mask's low seven bits, and once that is taken, TERM5's row 7.
;;   k: the record. off: the columns left out: l_law's seven bits, bit 7 the crossing, bit 8 the blend, so that the
;;   shortest contact alone is read. fnv: the FNV-1a 64 of the record's 320 bytes.
;; Result: 0; -1 when refused, by code 4 for a mask past its nine bits, or by l_law, which counts in its own words.
;; Reads XTAB5's c0 and beta and record 2's unit_e, unit_l and fseam. Writes what l_law writes, loff, argmin and row
;; 7: zero for k under 2 or with bit 7; else kind 6 on no species, p0 the unit of energy (kJ/mol), p1 one over the
;; unit of length (one over angstrom), p2 c0 and p3 beta (one over bohr), p4 the switch's start and p5 the cut
;; (angstrom).
(func $x_law (export "x_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $row i32) (local $rec i32) (local $L f64)
  (if (i32.and (local.get $off) (i32.xor (i32.const 511) (i32.const -1)))
    (then (return (call $x_refuse (i32.const 4)))))
  (if (call $l_law (local.get $k) (i32.and (local.get $off) (i32.const 127)) (local.get $fnv))
    (then (return (i32.const -1))))
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.store offset=12 (global.get $XW5)  ;; argmin
    (i32.and (i32.shr_u (local.get $off) (i32.const 8)) (i32.const 1)))
  (local.set $row (i32.add (global.get $TERM5) (i32.const 448)))
  (call $m_zero (local.get $row) (i32.const 64))
  (if (i32.or (i32.lt_u (local.get $k) (i32.const 2)) (i32.and (local.get $off) (i32.const 128)))
    (then (return (i32.const 0))))
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 672)))
  (local.set $L (f64.load offset=40 (local.get $rec)))  ;; unit_l
  (i32.store offset=0 (local.get $row) (i32.const 6))  ;; kind
  (i32.store offset=4 (local.get $row) (i32.const 7))  ;; ta
  (i32.store offset=8 (local.get $row) (i32.const 7))  ;; tb
  (i32.store offset=12 (local.get $row) (i32.load offset=276 (local.get $rec)))  ;; flags, fseam
  (f64.store offset=16 (local.get $row) (f64.load offset=32 (local.get $rec)))  ;; p0, unit_e
  (f64.store offset=24 (local.get $row) (f64.div (f64.const 1.0) (local.get $L)))  ;; p1
  (f64.store offset=32 (local.get $row) (f64.load offset=8 (global.get $XTAB5)))  ;; p2, c0
  (f64.store offset=40 (local.get $row) (f64.load offset=16 (global.get $XTAB5)))  ;; p3, beta
  (f64.store offset=48 (local.get $row) (f64.mul (f64.sub (f64.const 10.0) (f64.const 2.0)) (local.get $L)))  ;; p4
  (f64.store offset=56 (local.get $row) (f64.mul (f64.const 10.0) (local.get $L)))  ;; p5
  (i32.const 0))

;; $x_pair(k) -> f64 (export "x_pair"): THE CROSSING OF A PAIR OF THE MAP, read in bohr and hartree by the rule that
;; the mask names, with no shift and no force (CROSSING.md B7; referee `Mirror::x_pair`).
;;   k: the map's row, under its count of pairs.
;; Result: the energy, hartree; 0.0 when refused with code 5, a row that is no pair's or no fit.
;; Reads XMAP5, XTAB5, argmin. Writes XSCR5 and the sum of sizes; no scene is touched.
(func $x_pair (export "x_pair") (param $k i32) (result f64)
  (local $at i32) (local $row i32)
  (if (i32.or (i32.eqz (i32.load offset=8 (global.get $XW5)))  ;; fitted
        (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $XMAP5))))  ;; pairs
    (then
      (drop (call $x_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  ;; the row, its units one: p0 to p5
  (local.set $row (i32.add (global.get $XSCR5) (i32.const 256)))
  (f64.store offset=0 (local.get $row) (f64.const 1.0))
  (f64.store offset=8 (local.get $row) (f64.const 1.0))
  (f64.store offset=16 (local.get $row) (f64.load offset=8 (global.get $XTAB5)))  ;; c0
  (f64.store offset=24 (local.get $row) (f64.load offset=16 (global.get $XTAB5)))  ;; beta
  (f64.store offset=32 (local.get $row) (f64.sub (f64.const 10.0) (f64.const 2.0)))
  (f64.store offset=40 (local.get $row) (f64.const 10.0))
  ;; the donor's sites at the row's start and the acceptor's 72 bytes on; their frames beside the row
  (local.set $at (i32.add (i32.add (global.get $XMAP5) (i32.const 64)) (i32.mul (local.get $k) (i32.const 160))))
  (call $x_frame (local.get $at) (i32.add (global.get $XSCR5) (i32.const 320)))
  (call $x_frame (i32.add (local.get $at) (i32.const 72)) (i32.add (global.get $XSCR5) (i32.const 512)))
  (call $x_read (local.get $at) (i32.add (local.get $at) (i32.const 72))
    (i32.add (global.get $XSCR5) (i32.const 320)) (i32.add (global.get $XSCR5) (i32.const 512)) (local.get $row)
    (f64.const 0.0) (f64.const 0.0) (i32.const 1)))

;; ---------------------------------------------------------------------------------------------
;; the readings. Each changes nothing.

;; $x_hash() -> i64 (export "x_hash"): one FNV-1a 64 over XTAB5's 3,072 bytes and record 2's 320 (CROSSING.md B7;
;; referee `Mirror::x_hash`).
(func $x_hash (export "x_hash") (result i64)
  (call $m_fnv_on (call $m_fnv (global.get $XTAB5) (i32.const 3072))
    (i32.add (global.get $LBANK5) (i32.const 672)) (i32.const 320)))

;; $x_refusals() -> i32 (export "x_refusals"): refusals, the refused calls of x_fit, x_law and x_pair since the
;; module's boot (referee `Mirror::x_refusals`).
(func $x_refusals (export "x_refusals") (result i32) (i32.load offset=0 (global.get $XW5)))  ;; refusals

;; $x_why() -> i32 (export "x_why"): why, the code of the last refused call, 0 before any (referee `Mirror::x_why`).
(func $x_why (export "x_why") (result i32) (i32.load offset=4 (global.get $XW5)))  ;; why
