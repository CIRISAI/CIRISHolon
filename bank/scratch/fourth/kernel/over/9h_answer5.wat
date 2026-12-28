;; src_s5s/9h_answer5.wat: the answer, src_s5u/9h_answer5.wat, with one edit of briefs/FINE.md B3: under law 7
;; $u_answer makes the bending alone and then calls $s_answer (9i_fine5.wat) for the near third. The far third is law
;; 6's, with the coefficient of law 7's head in WU5. Under law 6 every bit is the whole answer's text's. Its first
;; lines follow as they stand.
;; =====================================================================================================
;; 9h_answer5.wat -- tier S5u, every water's answer to all the others, the near third and the far one.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water in a crowd feels all the others at once, and bends a little. The bent ones feel each other, and bend
;;   again. This fragment lets every molecule answer once, in the field of the whole liquid. Each molecule also notes
;;   40 numbers: the light balls near it, the heavy balls near it, and the field at its three charges. One rule reads
;;   the notes, takes back what each neighbour gives alone, and what is left is what threes hold. Last, three
;;   molecules far apart still pull a little as three, and that pull is added side by side.
;;
;; WHY IT EXISTS.
;;   Law 5 bends a molecule toward its pairs one at a time, and its liquid is 14% too dense at 300 K (briefs/WHOLE.md,
;;   brief 26). Law 6 lets it bend once, in the field of all. Tests U0 to U3 and U5, gate5u.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   WholeWater.lean, `two` and `three`: with each pair's own part off, two waters read their solve, and three
;;   their three solves and the answer's own third. $u_apart takes that part off. FarThird.lean, `walk_home`: the
;;   walk round any triangle of clouds is -3 (1 + 3 cos cos cos), whose sum over the threes $u_far computes.
;;
;; SPEC.    engine/kernel/briefs/WHOLE.md, B7 and B8's far third.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/whole5.rs, parts 6 and 9 of its head: `answer`, `gather`, `own`,
;;          `square`, `paired`, `tell`, `slopes`, `along`, `bend`, `tensor`, `far_table`, `look`, `thirds`. Bit for
;;          bit.
;;
;; THE 40 NUMBERS. Four kinds, which the square joins to no other: even 0 to 15, across 16 to 26, out 28 to 35, both
;;   36 to 39; place 27 holds 0.0. s is a contact's weight, c minus its line on the giver's arm, p, x and y its line
;;   on the taker's z, x and y, o minus its line on the giver's y. The partner's oxygen stands at (x, y, z) on the
;;   gatherer's axes. E0, E1 and E2 are the field at the seat, at H1 and at H2.
;;     0, 1, 2      given: the sums over its two hydrogens of s, s c, s p
;;     3 to 8       taken: the sums of s, s c, s p, (s p) p, (s x) x, (s c) p
;;     9 to 12      h; w z, (w z) z, (w x) x
;;     13 to 15     E0z; E1z + E2z - 2 E0z; E1x - E2x
;;     16, 17, 18   given: hydrogen 1's s, s c, s p less hydrogen 2's
;;     19, 20, 21   taken: the sums of s x, (s x) p, (s x) c;  22, 23: w x, (w x) z
;;     24, 25, 26   E0x; E1x + E2x - 2 E0x; E1z - E2z
;;     28; 29       taken: the sum of s y; given: the sum of s o;  30, 31 taken: the sums of (s y) p, (s y) c
;;     32, 33       w y, (w y) z;  34, 35: E0y; E1y + E2y - 2 E0y
;;     36; 37       taken: the sum of (s x) y; given: hydrogen 1's s o less hydrogen 2's;  38: (w x) y;  39: E1y - E2y
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; bohr and hartree).
;;   $UGATH5  1,440 x 640: what a molecule gathers, v, 40 f64 @0; y @320, the slope C v at the contacts' places times
;;            the sets' weights, 0.0 at the field's.
;;   $UPHI5   23,040 x 640, a row a row of $UNEAR5: what i gathers from j @0 and j from i @320, the partner's plain
;;            field in it after $u_answer or $u_gather.
;;   $UFAR5   4,099 x 16: the far third's table, row k at 196 k / 4,096 square bohr: the value, and the slope times
;;            the step.
;;   $UDIP5   m: array 3 k + o of set k and round o, 46,080 bytes an array, 32 a molecule. $UBENT5   G: array 2 k + o.
;;   $UPASS5  past 4,096: the square of the own part @4096, 3,744 bytes, laid as $UTAB5 is; f64 @7840 one over the
;;            arm; the small cloud's square @7848, one over its square @7856, its cube @7864 and its fifth power
;;            @7872; the charges of the seat @7880 and of a hydrogen @7888; ox @7896 and oz @7904, a molecule's own
;;            clouds' field.
;;   $UNB5    work of 1,424 bytes: one molecule's T @0 or a pair's two plain fields @0 and @96; T of the pair's i @192
;;            and j @288; the slopes on the 40 numbers @384 and @704; five lines of sites @1024, 80 bytes each. In
;;            $u_far the partners of one molecule, 64 bytes each; the pushes on them stand in $UPACK5, 32 bytes each.
;;   Read but owned by others: $WU5's words, $UTAB5, $UPOS5, $USITE5, $UAXIS5, $UFW5, $UFN5, $UPAIR5, $UNEAR5 and
;;   their rows $UPROW5, $UNROW5 (9g_whole5.wat, 9f_fit5u.wat). Written but owned by others: $UPW5, $UPN5; onto
;;   $USLOPE5, $UTURN5 and $UATOM5; $WU5 @160 and @168; $UPACK5.
;;
;; CALLS.     9g_whole5.wat: $u_dipoles, $u_exp2, $u_zero.
;; CALLED BY. 9g_whole5.wat: $u_run calls $u_answer and $u_far. 9f_fit5u.wat: $u_table once a law, and $u_gather.
;; EXPORTS.   none.
;; CERTIFIED. pins5u.json (PINS5U_SHAPE.md); gate5u.mjs, scripts5u.mjs, plants5u.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level. A
;;   sum runs in the order of the pairs, of the hydrogens or of the columns, and no line adds lane 0 to lane 1 but
;;   where the referee does. A term that is passed over is a zero added to a sum, which moves no bit.
;;
;; CONSTANTS.
;;   4.375, 5.25, 1.875; 10.5, 7.5   a cloud's slope over r and the next one, over its radius (WHOLE.md B5). 3.0   of
;;           a point's.
;;   196.0, 4,096, 0.0478515625, 3.0   the square of the far third's cut, bohr^2, its table's steps, one step, and the
;;           least square the table takes. 0.375 = 3 / 8 of the three cosines. 720.0 = 6!.
;;   0x1.8333333333333p+3 = 12.1 and 0x1.e666666666666p+0 = 1.9   the far third's switch: its start and width, bohr.
;;   10.0, 15.0, 6.0, -30.0   the switch over t from 0 to 1 and its slope.
;;   1000000000.0 and 3000000000000000000.0   a partner that is none, far on each axis, and its square.
;;   3,744 = (256 + 11 x 12 + 64 + 16) x 8   the bytes of the four squares. 46,080, 92,160, 138,240   one, two and
;;           three arrays of 1,440 x 32. 256, 8192   the mask's bits: the near third, the second round.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the pass's constants, and what two waters tell each other (WHOLE.md B7; referee, part 6)

;; $u_near_laws(): WHAT THE FRAGMENT'S SUMS READ, once a pass, into UPASS5 past 4,096 (referee `Form::square` with
;; `own`, `Cloud::new`, `Words`).
;; No result. Reads the words of WU5 and UTAB5. Writes the square of the own part @4096, C with 0.0 where the row and
;; the column are both a field's, and eight f64 @7840: one over the arm; the small cloud's square, one over its
;; square, its cube and its fifth power; the charges of a seat and of a hydrogen; then ox and oz of a molecule's own
;; clouds.
(func $u_near_laws
  (local $u i32) (local $p i32) (local $q f64) (local $r f64) (local $i1 f64) (local $i2 f64) (local $i3 f64)
  (local $up f64) (local $a f64) (local $b f64) (local $w f64) (local $c1 f64) (local $ch f64)
  (local.set $u (global.get $WU5))
  (local.set $p (i32.const 0))
  ;; one pass: two words of the square
  (loop $two
    (v128.store offset=4096 (i32.add (global.get $UPASS5) (local.get $p))
      (v128.load offset=0 (i32.add (global.get $UTAB5) (local.get $p))))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $two (i32.lt_u (local.get $p) (i32.const 3744))))
  ;; the field on the field: 13 to 15 of the even, 8 to 10 across, 6 and 7 out, 3 of both
  (local.set $p (global.get $UPASS5))
  (f64.store offset=5864 (local.get $p) (f64.const 0.0))
  (v128.store offset=5872 (local.get $p) (v128.const f64x2 0.0 0.0))
  (f64.store offset=5992 (local.get $p) (f64.const 0.0))
  (v128.store offset=6000 (local.get $p) (v128.const f64x2 0.0 0.0))
  (f64.store offset=6120 (local.get $p) (f64.const 0.0))
  (v128.store offset=6128 (local.get $p) (v128.const f64x2 0.0 0.0))
  (v128.store offset=6976 (local.get $p) (v128.const f64x2 0.0 0.0))
  (f64.store offset=6992 (local.get $p) (f64.const 0.0))
  (v128.store offset=7072 (local.get $p) (v128.const f64x2 0.0 0.0))
  (f64.store offset=7088 (local.get $p) (f64.const 0.0))
  (v128.store offset=7168 (local.get $p) (v128.const f64x2 0.0 0.0))
  (f64.store offset=7184 (local.get $p) (f64.const 0.0))
  (v128.store offset=7632 (local.get $p) (v128.const f64x2 0.0 0.0))
  (v128.store offset=7696 (local.get $p) (v128.const f64x2 0.0 0.0))
  (f64.store offset=7832 (local.get $p) (f64.const 0.0))
  ;; the small cloud and the charges
  (local.set $q (f64.load offset=80 (local.get $u)))
  (local.set $r (f64.load offset=56 (local.get $u)))
  (local.set $i1 (f64.div (f64.const 1.0) (local.get $r)))
  (local.set $i2 (f64.mul (local.get $i1) (local.get $i1)))
  (local.set $i3 (f64.mul (local.get $i2) (local.get $i1)))
  (f64.store offset=7840 (local.get $p) (f64.div (f64.const 1.0) (f64.load offset=96 (local.get $u))))
  (f64.store offset=7848 (local.get $p) (f64.mul (local.get $r) (local.get $r)))
  (f64.store offset=7856 (local.get $p) (local.get $i2))
  (f64.store offset=7864 (local.get $p) (local.get $i3))
  (f64.store offset=7872 (local.get $p) (f64.mul (local.get $i3) (local.get $i2)))
  (f64.store offset=7880 (local.get $p) (f64.mul (f64.const -2.0) (local.get $q)))
  (f64.store offset=7888 (local.get $p) (local.get $q))
  ;; a molecule's own clouds of radius RC on its own axes: A and B a hydrogen's place from the seat
  (local.set $up (f64.mul (f64.load offset=96 (local.get $u)) (f64.load offset=112 (local.get $u))))
  (local.set $a (f64.mul (f64.load offset=96 (local.get $u)) (f64.load offset=104 (local.get $u))))
  (local.set $b
    (f64.sub (local.get $up)
      (f64.mul (f64.mul (f64.const 2.0) (f64.load offset=88 (local.get $u))) (local.get $up))))
  (local.set $i1 (f64.div (f64.const 1.0) (f64.load offset=32 (local.get $u))))
  (local.set $i2 (f64.mul (local.get $i1) (local.get $i1)))
  (local.set $i3 (f64.mul (local.get $i2) (local.get $i1)))
  (local.set $w
    (f64.mul
      (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $b) (local.get $b)))
      (local.get $i2)))
  (local.set $c1
    (f64.mul (f64.load offset=7880 (local.get $p))
      (f64.mul (local.get $i3)
        (f64.sub (f64.const 4.375)
          (f64.mul (local.get $w) (f64.sub (f64.const 5.25) (f64.mul (local.get $w) (f64.const 1.875))))))))
  (local.set $w
    (f64.mul
      (f64.mul (f64.mul (f64.const 2.0) (local.get $a)) (f64.mul (f64.const 2.0) (local.get $a)))
      (local.get $i2)))
  (local.set $ch
    (f64.mul (local.get $q)
      (f64.mul (local.get $i3)
        (f64.sub (f64.const 4.375)
          (f64.mul (local.get $w) (f64.sub (f64.const 5.25) (f64.mul (local.get $w) (f64.const 1.875))))))))
  (f64.store offset=7896 (local.get $p)
    (f64.add (f64.mul (local.get $c1) (local.get $a))
      (f64.mul (local.get $ch) (f64.mul (f64.const 2.0) (local.get $a)))))
  (f64.store offset=7904 (local.get $p) (f64.mul (local.get $c1) (local.get $b))))

;; $u_give(p, y, e, r, g, t): ONE WATER'S TWO CONTACTS, TOLD TO BOTH (WHOLE.md B7, the table's contacts; referee
;; `gather`). Lane 0 is hydrogen 1, lane 1 hydrogen 2, and a number is the lanes' sum or their difference.
;;   p: the giver's places. y: the giver's axes. e: the taker's axes. r: the donation in the pair's record. g, t: the
;;   40 numbers of the giver and of the taker, whose places not told here keep what they hold.
;; No result. Reads UPASS5's one over the arm.
(func $u_give (param $p i32) (param $y i32) (param $e i32) (param $r i32) (param $g i32) (param $t i32)
  (local $k v128) (local $ux v128) (local $uy v128) (local $uz v128) (local $s v128) (local $c v128) (local $z v128)
  (local $x v128) (local $y1 v128) (local $o v128) (local $sc v128) (local $sz v128) (local $sx v128) (local $sy v128)
  (local $so v128) (local $a v128) (local $b v128) (local $q v128)
  ;; the arms a, the line u, and its five cosines
  (local.set $k (v128.load64_splat offset=7840 (global.get $UPASS5)))
  (local.set $ux (v128.load offset=0 (local.get $r)))
  (local.set $uy (v128.load offset=16 (local.get $r)))
  (local.set $uz (v128.load offset=32 (local.get $r)))
  (local.set $s (v128.load offset=64 (local.get $r)))
  (local.set $c
    (f64x2.neg
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $ux)
            (f64x2.mul
              (f64x2.sub
                (v128.load64_lane offset=64 1 (local.get $p) (v128.load64_zero offset=32 (local.get $p)))
                (v128.load64_splat offset=0 (local.get $p)))
              (local.get $k)))
          (f64x2.mul (local.get $uy)
            (f64x2.mul
              (f64x2.sub
                (v128.load64_lane offset=72 1 (local.get $p) (v128.load64_zero offset=40 (local.get $p)))
                (v128.load64_splat offset=8 (local.get $p)))
              (local.get $k))))
        (f64x2.mul (local.get $uz)
          (f64x2.mul
            (f64x2.sub
              (v128.load64_lane offset=80 1 (local.get $p) (v128.load64_zero offset=48 (local.get $p)))
              (v128.load64_splat offset=16 (local.get $p)))
            (local.get $k))))))
  (local.set $z
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $ux) (v128.load64_splat offset=64 (local.get $e)))
        (f64x2.mul (local.get $uy) (v128.load64_splat offset=72 (local.get $e))))
      (f64x2.mul (local.get $uz) (v128.load64_splat offset=80 (local.get $e)))))
  (local.set $x
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $ux) (v128.load64_splat offset=0 (local.get $e)))
        (f64x2.mul (local.get $uy) (v128.load64_splat offset=8 (local.get $e))))
      (f64x2.mul (local.get $uz) (v128.load64_splat offset=16 (local.get $e)))))
  (local.set $y1
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $ux) (v128.load64_splat offset=32 (local.get $e)))
        (f64x2.mul (local.get $uy) (v128.load64_splat offset=40 (local.get $e))))
      (f64x2.mul (local.get $uz) (v128.load64_splat offset=48 (local.get $e)))))
  (local.set $o
    (f64x2.neg
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $ux) (v128.load64_splat offset=32 (local.get $y)))
          (f64x2.mul (local.get $uy) (v128.load64_splat offset=40 (local.get $y))))
        (f64x2.mul (local.get $uz) (v128.load64_splat offset=48 (local.get $y))))))
  (local.set $sc (f64x2.mul (local.get $s) (local.get $c)))
  (local.set $sz (f64x2.mul (local.get $s) (local.get $z)))
  (local.set $sx (f64x2.mul (local.get $s) (local.get $x)))
  (local.set $sy (f64x2.mul (local.get $s) (local.get $y1)))
  (local.set $so (f64x2.mul (local.get $s) (local.get $o)))
  ;; given: 0, 1, 2 and 29 the sums, 16, 17, 18 and 37 the differences; taken: 3 and 4 are 0 and 1 again
  (local.set $a (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s) (local.get $sc)))
  (local.set $b (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s) (local.get $sc)))
  (local.set $q (f64x2.add (local.get $a) (local.get $b)))
  (v128.store offset=0 (local.get $g) (local.get $q))
  (v128.store offset=24 (local.get $t) (local.get $q))
  (v128.store offset=128 (local.get $g) (f64x2.sub (local.get $a) (local.get $b)))
  (local.set $a (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $sz) (local.get $so)))
  (local.set $b (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $sz) (local.get $so)))
  (local.set $q (f64x2.add (local.get $a) (local.get $b)))
  (v128.store64_lane offset=16 0 (local.get $g) (local.get $q))
  (v128.store64_lane offset=40 0 (local.get $t) (local.get $q))
  (v128.store64_lane offset=232 1 (local.get $g) (local.get $q))
  (local.set $q (f64x2.sub (local.get $a) (local.get $b)))
  (v128.store64_lane offset=144 0 (local.get $g) (local.get $q))
  (v128.store64_lane offset=296 1 (local.get $g) (local.get $q))
  ;; taken: 6, 7; 8, 19; 20, 21; 28, 36; 30, 31
  (local.set $a (f64x2.mul (local.get $sz) (local.get $z)))
  (local.set $b (f64x2.mul (local.get $sx) (local.get $x)))
  (v128.store offset=48 (local.get $t)
    (f64x2.add
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (f64x2.mul (local.get $sc) (local.get $z)))
  (local.set $q
    (f64x2.add
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $sx))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $sx))))
  (v128.store64_lane offset=64 0 (local.get $t) (local.get $q))
  (v128.store64_lane offset=152 1 (local.get $t) (local.get $q))
  (local.set $a (f64x2.mul (local.get $sx) (local.get $z)))
  (local.set $b (f64x2.mul (local.get $sx) (local.get $c)))
  (v128.store offset=160 (local.get $t)
    (f64x2.add
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (f64x2.mul (local.get $sx) (local.get $y1)))
  (local.set $q
    (f64x2.add
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $sy) (local.get $a))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $sy) (local.get $a))))
  (v128.store64_lane offset=224 0 (local.get $t) (local.get $q))
  (v128.store64_lane offset=288 1 (local.get $t) (local.get $q))
  (local.set $a (f64x2.mul (local.get $sy) (local.get $z)))
  (local.set $b (f64x2.mul (local.get $sy) (local.get $c)))
  (v128.store offset=240 (local.get $t)
    (f64x2.add
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))))

;; $u_contacts(n): WHAT EVERY WATER GATHERS OF CONTACTS (WHOLE.md B7; referee `answer`, before the first set). A
;; pair's numbers go into UPHI5, i's 40 @0 and j's 40 @320, their field places 0.0, and onto the sums of its two
;; waters.
;;   n: the molecules.
;; No result. Reads UPOS5, UAXIS5, UNEAR5. Writes UPHI5 and UGATH5's v.
;; Must not break: a sum runs in the pairs' order. A donation that no flag names holds zeros, which move no bit.
(func $u_contacts (param $n i32)
  (local $p i32) (local $end i32) (local $f i32) (local $i i32) (local $j i32) (local $ei i32) (local $ej i32)
  (local $flags i32) (local $ux v128) (local $uy v128) (local $uz v128) (local $x v128) (local $y v128)
  (local $z v128) (local $h v128) (local $w v128) (local $wx v128) (local $wy v128) (local $wz v128) (local $q v128)
  (local $r v128)
  (call $u_near_laws)
  (call $u_zero (global.get $UGATH5) (i32.mul (i32.const 640) (local.get $n)))
  (local.set $p (global.get $UNEAR5))
  (local.set $end (i32.load offset=0 (i32.add (global.get $UNROW5) (i32.shl (local.get $n) (i32.const 2)))))
  (local.set $f (global.get $UPHI5))
  ;; one pass: the pair at p
  (block $done
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (loop $pair
      (local.set $i (i32.mul (i32.const 96) (i32.load offset=0 (local.get $p))))
      (local.set $j (i32.mul (i32.const 96) (i32.load offset=4 (local.get $p))))
      (local.set $ei (i32.add (global.get $UAXIS5) (local.get $i)))
      (local.set $ej (i32.add (global.get $UAXIS5) (local.get $j)))
      (local.set $flags (i32.load offset=8 (local.get $p)))
      (v128.store offset=0 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=16 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=32 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=48 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=64 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=80 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=96 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=112 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=128 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=144 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=160 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=176 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=192 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=208 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=224 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=240 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=256 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=272 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=288 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=304 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=320 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=336 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=352 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=368 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=384 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=400 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=416 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=432 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=448 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=464 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=480 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=496 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=512 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=528 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=544 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=560 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=576 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=592 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=608 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=624 (local.get $f) (v128.const f64x2 0.0 0.0))
      (if (i32.and (local.get $flags) (i32.const 1))
        (then
          (call $u_give
            (i32.add (global.get $UPOS5) (local.get $i))
            (local.get $ei)
            (local.get $ej)
            (i32.add (local.get $p) (i32.const 96))
            (local.get $f)
            (i32.add (local.get $f) (i32.const 320)))))
      (if (i32.and (local.get $flags) (i32.const 2))
        (then
          (call $u_give
            (i32.add (global.get $UPOS5) (local.get $j))
            (local.get $ej)
            (local.get $ei)
            (i32.add (local.get $p) (i32.const 192))
            (i32.add (local.get $f) (i32.const 320))
            (local.get $f))))
      ;; the partner's oxygen, i's line u in lane 0 and j's, minus u, in lane 1
      (local.set $ux
        (v128.xor (v128.load64_splat offset=32 (local.get $p)) (v128.const i64x2 0 0x8000000000000000)))
      (local.set $uy
        (v128.xor (v128.load64_splat offset=40 (local.get $p)) (v128.const i64x2 0 0x8000000000000000)))
      (local.set $uz
        (v128.xor (v128.load64_splat offset=48 (local.get $p)) (v128.const i64x2 0 0x8000000000000000)))
      (local.set $x
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $ux)
              (v128.load64_lane offset=0 1 (local.get $ej) (v128.load64_zero offset=0 (local.get $ei))))
            (f64x2.mul (local.get $uy)
              (v128.load64_lane offset=8 1 (local.get $ej) (v128.load64_zero offset=8 (local.get $ei)))))
          (f64x2.mul (local.get $uz)
            (v128.load64_lane offset=16 1 (local.get $ej) (v128.load64_zero offset=16 (local.get $ei))))))
      (local.set $y
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $ux)
              (v128.load64_lane offset=32 1 (local.get $ej) (v128.load64_zero offset=32 (local.get $ei))))
            (f64x2.mul (local.get $uy)
              (v128.load64_lane offset=40 1 (local.get $ej) (v128.load64_zero offset=40 (local.get $ei)))))
          (f64x2.mul (local.get $uz)
            (v128.load64_lane offset=48 1 (local.get $ej) (v128.load64_zero offset=48 (local.get $ei))))))
      (local.set $z
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $ux)
              (v128.load64_lane offset=64 1 (local.get $ej) (v128.load64_zero offset=64 (local.get $ei))))
            (f64x2.mul (local.get $uy)
              (v128.load64_lane offset=72 1 (local.get $ej) (v128.load64_zero offset=72 (local.get $ei)))))
          (f64x2.mul (local.get $uz)
            (v128.load64_lane offset=80 1 (local.get $ej) (v128.load64_zero offset=80 (local.get $ei))))))
      (local.set $h (v128.load64_splat offset=64 (local.get $p)))
      (local.set $w (v128.load64_splat offset=72 (local.get $p)))
      (local.set $wx (f64x2.mul (local.get $w) (local.get $x)))
      (local.set $wy (f64x2.mul (local.get $w) (local.get $y)))
      (local.set $wz (f64x2.mul (local.get $w) (local.get $z)))
      (local.set $q (f64x2.mul (local.get $wz) (local.get $z)))
      (local.set $r (f64x2.mul (local.get $wx) (local.get $x)))
      (v128.store64_lane offset=72 0 (local.get $f) (local.get $h))
      (v128.store64_lane offset=392 1 (local.get $f) (local.get $h))
      (v128.store offset=80 (local.get $f)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $wz) (local.get $q)))
      (v128.store offset=400 (local.get $f)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $wz) (local.get $q)))
      (v128.store64_lane offset=96 0 (local.get $f) (local.get $r))
      (v128.store64_lane offset=416 1 (local.get $f) (local.get $r))
      (local.set $q (f64x2.mul (local.get $wx) (local.get $z)))
      (v128.store offset=176 (local.get $f)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $wx) (local.get $q)))
      (v128.store offset=496 (local.get $f)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $wx) (local.get $q)))
      (local.set $q (f64x2.mul (local.get $wy) (local.get $z)))
      (v128.store offset=256 (local.get $f)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $wy) (local.get $q)))
      (v128.store offset=576 (local.get $f)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $wy) (local.get $q)))
      (local.set $q (f64x2.mul (local.get $wx) (local.get $y)))
      (v128.store64_lane offset=304 0 (local.get $f) (local.get $q))
      (v128.store64_lane offset=624 1 (local.get $f) (local.get $q))
      ;; onto the two sums
      (local.set $i
        (i32.add (global.get $UGATH5) (i32.mul (i32.const 640) (i32.load offset=0 (local.get $p)))))
      (local.set $j
        (i32.add (global.get $UGATH5) (i32.mul (i32.const 640) (i32.load offset=4 (local.get $p)))))
      (v128.store offset=0 (local.get $i)
        (f64x2.add (v128.load offset=0 (local.get $i)) (v128.load offset=0 (local.get $f))))
      (v128.store offset=0 (local.get $j)
        (f64x2.add (v128.load offset=0 (local.get $j)) (v128.load offset=320 (local.get $f))))
      (v128.store offset=16 (local.get $i)
        (f64x2.add (v128.load offset=16 (local.get $i)) (v128.load offset=16 (local.get $f))))
      (v128.store offset=16 (local.get $j)
        (f64x2.add (v128.load offset=16 (local.get $j)) (v128.load offset=336 (local.get $f))))
      (v128.store offset=32 (local.get $i)
        (f64x2.add (v128.load offset=32 (local.get $i)) (v128.load offset=32 (local.get $f))))
      (v128.store offset=32 (local.get $j)
        (f64x2.add (v128.load offset=32 (local.get $j)) (v128.load offset=352 (local.get $f))))
      (v128.store offset=48 (local.get $i)
        (f64x2.add (v128.load offset=48 (local.get $i)) (v128.load offset=48 (local.get $f))))
      (v128.store offset=48 (local.get $j)
        (f64x2.add (v128.load offset=48 (local.get $j)) (v128.load offset=368 (local.get $f))))
      (v128.store offset=64 (local.get $i)
        (f64x2.add (v128.load offset=64 (local.get $i)) (v128.load offset=64 (local.get $f))))
      (v128.store offset=64 (local.get $j)
        (f64x2.add (v128.load offset=64 (local.get $j)) (v128.load offset=384 (local.get $f))))
      (v128.store offset=80 (local.get $i)
        (f64x2.add (v128.load offset=80 (local.get $i)) (v128.load offset=80 (local.get $f))))
      (v128.store offset=80 (local.get $j)
        (f64x2.add (v128.load offset=80 (local.get $j)) (v128.load offset=400 (local.get $f))))
      (v128.store offset=96 (local.get $i)
        (f64x2.add (v128.load offset=96 (local.get $i)) (v128.load offset=96 (local.get $f))))
      (v128.store offset=96 (local.get $j)
        (f64x2.add (v128.load offset=96 (local.get $j)) (v128.load offset=416 (local.get $f))))
      (v128.store offset=112 (local.get $i)
        (f64x2.add (v128.load offset=112 (local.get $i)) (v128.load offset=112 (local.get $f))))
      (v128.store offset=112 (local.get $j)
        (f64x2.add (v128.load offset=112 (local.get $j)) (v128.load offset=432 (local.get $f))))
      (v128.store offset=128 (local.get $i)
        (f64x2.add (v128.load offset=128 (local.get $i)) (v128.load offset=128 (local.get $f))))
      (v128.store offset=128 (local.get $j)
        (f64x2.add (v128.load offset=128 (local.get $j)) (v128.load offset=448 (local.get $f))))
      (v128.store offset=144 (local.get $i)
        (f64x2.add (v128.load offset=144 (local.get $i)) (v128.load offset=144 (local.get $f))))
      (v128.store offset=144 (local.get $j)
        (f64x2.add (v128.load offset=144 (local.get $j)) (v128.load offset=464 (local.get $f))))
      (v128.store offset=160 (local.get $i)
        (f64x2.add (v128.load offset=160 (local.get $i)) (v128.load offset=160 (local.get $f))))
      (v128.store offset=160 (local.get $j)
        (f64x2.add (v128.load offset=160 (local.get $j)) (v128.load offset=480 (local.get $f))))
      (v128.store offset=176 (local.get $i)
        (f64x2.add (v128.load offset=176 (local.get $i)) (v128.load offset=176 (local.get $f))))
      (v128.store offset=176 (local.get $j)
        (f64x2.add (v128.load offset=176 (local.get $j)) (v128.load offset=496 (local.get $f))))
      (v128.store offset=192 (local.get $i)
        (f64x2.add (v128.load offset=192 (local.get $i)) (v128.load offset=192 (local.get $f))))
      (v128.store offset=192 (local.get $j)
        (f64x2.add (v128.load offset=192 (local.get $j)) (v128.load offset=512 (local.get $f))))
      (v128.store offset=208 (local.get $i)
        (f64x2.add (v128.load offset=208 (local.get $i)) (v128.load offset=208 (local.get $f))))
      (v128.store offset=208 (local.get $j)
        (f64x2.add (v128.load offset=208 (local.get $j)) (v128.load offset=528 (local.get $f))))
      (v128.store offset=224 (local.get $i)
        (f64x2.add (v128.load offset=224 (local.get $i)) (v128.load offset=224 (local.get $f))))
      (v128.store offset=224 (local.get $j)
        (f64x2.add (v128.load offset=224 (local.get $j)) (v128.load offset=544 (local.get $f))))
      (v128.store offset=240 (local.get $i)
        (f64x2.add (v128.load offset=240 (local.get $i)) (v128.load offset=240 (local.get $f))))
      (v128.store offset=240 (local.get $j)
        (f64x2.add (v128.load offset=240 (local.get $j)) (v128.load offset=560 (local.get $f))))
      (v128.store offset=256 (local.get $i)
        (f64x2.add (v128.load offset=256 (local.get $i)) (v128.load offset=256 (local.get $f))))
      (v128.store offset=256 (local.get $j)
        (f64x2.add (v128.load offset=256 (local.get $j)) (v128.load offset=576 (local.get $f))))
      (v128.store offset=272 (local.get $i)
        (f64x2.add (v128.load offset=272 (local.get $i)) (v128.load offset=272 (local.get $f))))
      (v128.store offset=272 (local.get $j)
        (f64x2.add (v128.load offset=272 (local.get $j)) (v128.load offset=592 (local.get $f))))
      (v128.store offset=288 (local.get $i)
        (f64x2.add (v128.load offset=288 (local.get $i)) (v128.load offset=288 (local.get $f))))
      (v128.store offset=288 (local.get $j)
        (f64x2.add (v128.load offset=288 (local.get $j)) (v128.load offset=608 (local.get $f))))
      (v128.store offset=304 (local.get $i)
        (f64x2.add (v128.load offset=304 (local.get $i)) (v128.load offset=304 (local.get $f))))
      (v128.store offset=304 (local.get $j)
        (f64x2.add (v128.load offset=304 (local.get $j)) (v128.load offset=624 (local.get $f))))
      (local.set $f (i32.add (local.get $f) (i32.const 640)))
      (local.set $p (i32.add (local.get $p) (i32.const 288)))
      (br_if $pair (i32.lt_u (local.get $p) (local.get $end))))))

;; $u_tell(e, f, v): THE FIELD'S NINE NUMBERS (WHOLE.md B7, the table's last column; referee `tell`).
;;   e: a molecule's axes. f: its field at the seat, H1 and H2, 32 bytes each. v: its 40 numbers.
;; No result. Writes places 13, 14, 15, 24, 25, 26, 34, 35 and 39 of v, and 0.0 at 27.
(func $u_tell (param $e i32) (param $f i32) (param $v i32)
  (local $x0 v128) (local $x1 v128) (local $x2 v128) (local $a v128) (local $z0 f64) (local $fx v128) (local $fy v128)
  (local $fz v128) (local $p v128) (local $q v128) (local $r v128) (local $b v128) (local $c v128) (local $s v128)
  (local $d v128) (local $z1 f64) (local $z2 f64)
  (local.set $x0
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load offset=0 (local.get $e))
      (v128.load offset=32 (local.get $e))))
  (local.set $x1
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (v128.load offset=0 (local.get $e))
      (v128.load offset=32 (local.get $e))))
  (local.set $x2
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load offset=16 (local.get $e))
      (v128.load offset=48 (local.get $e))))
  ;; the seat's field on x and y, and on z; then the two hydrogens' on each axis, a hydrogen a lane
  (local.set $a
    (f64x2.add
      (f64x2.add
        (f64x2.mul (v128.load64_splat offset=0 (local.get $f)) (local.get $x0))
        (f64x2.mul (v128.load64_splat offset=8 (local.get $f)) (local.get $x1)))
      (f64x2.mul (v128.load64_splat offset=16 (local.get $f)) (local.get $x2))))
  (local.set $z0
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $f)) (f64.load offset=64 (local.get $e)))
        (f64.mul (f64.load offset=8 (local.get $f)) (f64.load offset=72 (local.get $e))))
      (f64.mul (f64.load offset=16 (local.get $f)) (f64.load offset=80 (local.get $e)))))
  (local.set $fx
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load offset=32 (local.get $f))
      (v128.load offset=64 (local.get $f))))
  (local.set $fy
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (v128.load offset=32 (local.get $f))
      (v128.load offset=64 (local.get $f))))
  (local.set $fz
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load offset=48 (local.get $f))
      (v128.load offset=80 (local.get $f))))
  (local.set $p
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $fx) (v128.load64_splat offset=0 (local.get $e)))
        (f64x2.mul (local.get $fy) (v128.load64_splat offset=8 (local.get $e))))
      (f64x2.mul (local.get $fz) (v128.load64_splat offset=16 (local.get $e)))))
  (local.set $q
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $fx) (v128.load64_splat offset=32 (local.get $e)))
        (f64x2.mul (local.get $fy) (v128.load64_splat offset=40 (local.get $e))))
      (f64x2.mul (local.get $fz) (v128.load64_splat offset=48 (local.get $e)))))
  (local.set $r
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $fx) (v128.load64_splat offset=64 (local.get $e)))
        (f64x2.mul (local.get $fy) (v128.load64_splat offset=72 (local.get $e))))
      (f64x2.mul (local.get $fz) (v128.load64_splat offset=80 (local.get $e)))))
  (local.set $b (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q)))
  (local.set $c (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))
  (local.set $s
    (f64x2.sub (f64x2.add (local.get $b) (local.get $c))
      (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $a))))
  (local.set $d (f64x2.sub (local.get $b) (local.get $c)))
  (local.set $z1 (f64x2.extract_lane 0 (local.get $r)))
  (local.set $z2 (f64x2.extract_lane 1 (local.get $r)))
  (f64.store offset=104 (local.get $v) (local.get $z0))
  (v128.store offset=112 (local.get $v)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
      (f64x2.splat (f64.sub (f64.add (local.get $z1) (local.get $z2)) (f64.mul (f64.const 2.0) (local.get $z0))))
      (local.get $d)))
  (v128.store offset=192 (local.get $v)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $s)))
  (v128.store offset=208 (local.get $v)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (f64x2.splat (f64.sub (local.get $z1) (local.get $z2)))
      (v128.const f64x2 0.0 0.0)))
  (v128.store offset=272 (local.get $v)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $s)))
  (v128.store offset=304 (local.get $v)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load64_splat offset=304 (local.get $v))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $d) (local.get $d)))))

;; $u_untell(e, f, g, w, to, t): THE WAY BACK (referee `slopes`, `along` and the turn's lines): the slopes on the nine
;; numbers become the slope on the field at the three sites, and turn the axes.
;;   e, f: the molecule's axes and the field that was told. g: the slopes on the 40 numbers. w: a weight in two lanes,
;;   on the axes' slopes alone. to: the molecule's row of UTURN5. t: where T goes, 32 bytes a site.
;; No result.
(func $u_untell (param $e i32) (param $f i32) (param $g i32) (param $w v128) (param $to i32) (param $t i32)
  (local $p v128) (local $q v128) (local $r v128) (local $k0 v128) (local $k1 v128) (local $k2 v128) (local $l0 v128)
  (local $l1 v128) (local $l2 v128) (local $xx v128) (local $xz v128) (local $yx v128) (local $yz v128)
  (local $zx v128) (local $zz v128)
  ;; K: a row a site, a column an axis; k0, k1 and k2 hold x in lane 0 and y in lane 1, l0, l1 and l2 hold z
  (local.set $p
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load offset=192 (local.get $g))
      (v128.load offset=272 (local.get $g))))
  (local.set $q
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (v128.load offset=192 (local.get $g))
      (v128.load offset=272 (local.get $g))))
  (local.set $r (v128.load64_lane offset=312 1 (local.get $g) (v128.load64_zero offset=120 (local.get $g))))
  (local.set $k0 (f64x2.sub (local.get $p) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $q))))
  (local.set $k1 (f64x2.add (local.get $q) (local.get $r)))
  (local.set $k2 (f64x2.sub (local.get $q) (local.get $r)))
  (local.set $p (v128.load64_splat offset=112 (local.get $g)))
  (local.set $l0
    (f64x2.sub (v128.load64_splat offset=104 (local.get $g))
      (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $p))))
  (local.set $l1 (f64x2.add (local.get $p) (v128.load64_splat offset=208 (local.get $g))))
  (local.set $l2 (f64x2.sub (local.get $p) (v128.load64_splat offset=208 (local.get $g))))
  (local.set $xx (v128.load offset=0 (local.get $e)))
  (local.set $xz (v128.load offset=16 (local.get $e)))
  (local.set $yx (v128.load offset=32 (local.get $e)))
  (local.set $yz (v128.load offset=48 (local.get $e)))
  (local.set $zx (v128.load offset=64 (local.get $e)))
  (local.set $zz (v128.load offset=80 (local.get $e)))
  (local.set $p (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $k0) (local.get $k0)))
  (local.set $q (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $k0) (local.get $k0)))
  (v128.store offset=0 (local.get $t)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $p) (local.get $xx)) (f64x2.mul (local.get $q) (local.get $yx)))
      (f64x2.mul (local.get $l0) (local.get $zx))))
  (v128.store offset=16 (local.get $t)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $p) (local.get $xz)) (f64x2.mul (local.get $q) (local.get $yz)))
      (f64x2.mul (local.get $l0) (local.get $zz))))
  (local.set $p (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $k1) (local.get $k1)))
  (local.set $q (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $k1) (local.get $k1)))
  (v128.store offset=32 (local.get $t)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $p) (local.get $xx)) (f64x2.mul (local.get $q) (local.get $yx)))
      (f64x2.mul (local.get $l1) (local.get $zx))))
  (v128.store offset=48 (local.get $t)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $p) (local.get $xz)) (f64x2.mul (local.get $q) (local.get $yz)))
      (f64x2.mul (local.get $l1) (local.get $zz))))
  (local.set $p (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $k2) (local.get $k2)))
  (local.set $q (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $k2) (local.get $k2)))
  (v128.store offset=64 (local.get $t)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $p) (local.get $xx)) (f64x2.mul (local.get $q) (local.get $yx)))
      (f64x2.mul (local.get $l2) (local.get $zx))))
  (v128.store offset=80 (local.get $t)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $p) (local.get $xz)) (f64x2.mul (local.get $q) (local.get $yz)))
      (f64x2.mul (local.get $l2) (local.get $zz))))
  ;; the axes: each gains its column of K times the three fields
  (local.set $xx (v128.load offset=0 (local.get $f)))
  (local.set $xz (v128.load offset=16 (local.get $f)))
  (local.set $yx (v128.load offset=32 (local.get $f)))
  (local.set $yz (v128.load offset=48 (local.get $f)))
  (local.set $zx (v128.load offset=64 (local.get $f)))
  (local.set $zz (v128.load offset=80 (local.get $f)))
  (local.set $p (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $k0) (local.get $k0)))
  (local.set $q (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $k1) (local.get $k1)))
  (local.set $r (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $k2) (local.get $k2)))
  (v128.store offset=0 (local.get $to)
    (f64x2.add (v128.load offset=0 (local.get $to))
      (f64x2.mul (local.get $w)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (local.get $xx)) (f64x2.mul (local.get $q) (local.get $yx)))
          (f64x2.mul (local.get $r) (local.get $zx))))))
  (v128.store offset=16 (local.get $to)
    (f64x2.add (v128.load offset=16 (local.get $to))
      (f64x2.mul (local.get $w)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (local.get $xz)) (f64x2.mul (local.get $q) (local.get $yz)))
          (f64x2.mul (local.get $r) (local.get $zz))))))
  (local.set $p (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $k0) (local.get $k0)))
  (local.set $q (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $k1) (local.get $k1)))
  (local.set $r (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $k2) (local.get $k2)))
  (v128.store offset=32 (local.get $to)
    (f64x2.add (v128.load offset=32 (local.get $to))
      (f64x2.mul (local.get $w)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (local.get $xx)) (f64x2.mul (local.get $q) (local.get $yx)))
          (f64x2.mul (local.get $r) (local.get $zx))))))
  (v128.store offset=48 (local.get $to)
    (f64x2.add (v128.load offset=48 (local.get $to))
      (f64x2.mul (local.get $w)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (local.get $xz)) (f64x2.mul (local.get $q) (local.get $yz)))
          (f64x2.mul (local.get $r) (local.get $zz))))))
  (local.set $p (local.get $l0))
  (local.set $q (local.get $l1))
  (local.set $r (local.get $l2))
  (v128.store offset=64 (local.get $to)
    (f64x2.add (v128.load offset=64 (local.get $to))
      (f64x2.mul (local.get $w)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (local.get $xx)) (f64x2.mul (local.get $q) (local.get $yx)))
          (f64x2.mul (local.get $r) (local.get $zx))))))
  (v128.store offset=80 (local.get $to)
    (f64x2.add (v128.load offset=80 (local.get $to))
      (f64x2.mul (local.get $w)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (local.get $xz)) (f64x2.mul (local.get $q) (local.get $yz)))
          (f64x2.mul (local.get $r) (local.get $zz)))))))

;; $u_square(c, v, g) -> f64: ONE SQUARE FORM A KIND (WHOLE.md B7; referee `square`, `paired`): g = C v, the four
;; kinds one after another, and v.g. A number's sum takes the columns c in rising order from 0.0; two numbers stand in
;; a vector, for C's column is its row.
;;   c: a square as UTAB5 lays it. v: 40 numbers. g: where the 40 slopes go.
;; Result: v.g, the lanes' sum over the places by twos.
;; Must not break: a column whose number is 0.0 is passed over, which moves no bit.
(func $u_square (param $c i32) (param $v i32) (param $g i32) (result f64)
  (local $p i32) (local $end i32) (local $x v128) (local $a0 v128) (local $a1 v128) (local $a2 v128) (local $a3 v128)
  (local $a4 v128) (local $a5 v128) (local $a6 v128) (local $a7 v128) (local $e v128)
  (local.set $p (local.get $v))
  (local.set $end (i32.add (local.get $v) (i32.const 128)))
  ;; even: one pass a column of 16
  (loop $even
    (block $next
      (br_if $next (f64.eq (f64.load offset=0 (local.get $p)) (f64.const 0.0)))
      (local.set $x (v128.load64_splat offset=0 (local.get $p)))
      (local.set $a0
        (f64x2.add (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $c)))))
      (local.set $a1
        (f64x2.add (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $c)))))
      (local.set $a2
        (f64x2.add (local.get $a2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $c)))))
      (local.set $a3
        (f64x2.add (local.get $a3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $c)))))
      (local.set $a4
        (f64x2.add (local.get $a4) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $c)))))
      (local.set $a5
        (f64x2.add (local.get $a5) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $c)))))
      (local.set $a6
        (f64x2.add (local.get $a6) (f64x2.mul (local.get $x) (v128.load offset=96 (local.get $c)))))
      (local.set $a7
        (f64x2.add (local.get $a7) (f64x2.mul (local.get $x) (v128.load offset=112 (local.get $c))))))
    (local.set $c (i32.add (local.get $c) (i32.const 128)))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $even (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=0 (local.get $g) (local.get $a0))
  (v128.store offset=16 (local.get $g) (local.get $a1))
  (v128.store offset=32 (local.get $g) (local.get $a2))
  (v128.store offset=48 (local.get $g) (local.get $a3))
  (v128.store offset=64 (local.get $g) (local.get $a4))
  (v128.store offset=80 (local.get $g) (local.get $a5))
  (v128.store offset=96 (local.get $g) (local.get $a6))
  (v128.store offset=112 (local.get $g) (local.get $a7))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=0 (local.get $v)) (local.get $a0))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=16 (local.get $v)) (local.get $a1))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=32 (local.get $v)) (local.get $a2))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=48 (local.get $v)) (local.get $a3))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=64 (local.get $v)) (local.get $a4))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=80 (local.get $v)) (local.get $a5))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=96 (local.get $v)) (local.get $a6))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=112 (local.get $v)) (local.get $a7))))
  ;; across: 11 columns, in rows of 12
  (local.set $a0 (v128.const f64x2 0.0 0.0))
  (local.set $a1 (v128.const f64x2 0.0 0.0))
  (local.set $a2 (v128.const f64x2 0.0 0.0))
  (local.set $a3 (v128.const f64x2 0.0 0.0))
  (local.set $a4 (v128.const f64x2 0.0 0.0))
  (local.set $a5 (v128.const f64x2 0.0 0.0))
  (local.set $end (i32.add (local.get $v) (i32.const 216)))
  (loop $across
    (block $next
      (br_if $next (f64.eq (f64.load offset=0 (local.get $p)) (f64.const 0.0)))
      (local.set $x (v128.load64_splat offset=0 (local.get $p)))
      (local.set $a0
        (f64x2.add (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $c)))))
      (local.set $a1
        (f64x2.add (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $c)))))
      (local.set $a2
        (f64x2.add (local.get $a2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $c)))))
      (local.set $a3
        (f64x2.add (local.get $a3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $c)))))
      (local.set $a4
        (f64x2.add (local.get $a4) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $c)))))
      (local.set $a5
        (f64x2.add (local.get $a5) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $c))))))
    (local.set $c (i32.add (local.get $c) (i32.const 96)))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $across (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=128 (local.get $g) (local.get $a0))
  (v128.store offset=144 (local.get $g) (local.get $a1))
  (v128.store offset=160 (local.get $g) (local.get $a2))
  (v128.store offset=176 (local.get $g) (local.get $a3))
  (v128.store offset=192 (local.get $g) (local.get $a4))
  (v128.store offset=208 (local.get $g) (local.get $a5))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=128 (local.get $v)) (local.get $a0))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=144 (local.get $v)) (local.get $a1))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=160 (local.get $v)) (local.get $a2))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=176 (local.get $v)) (local.get $a3))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=192 (local.get $v)) (local.get $a4))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=208 (local.get $v)) (local.get $a5))))
  ;; out: 8 columns
  (local.set $a0 (v128.const f64x2 0.0 0.0))
  (local.set $a1 (v128.const f64x2 0.0 0.0))
  (local.set $a2 (v128.const f64x2 0.0 0.0))
  (local.set $a3 (v128.const f64x2 0.0 0.0))
  (local.set $p (i32.add (local.get $v) (i32.const 224)))
  (local.set $end (i32.add (local.get $v) (i32.const 288)))
  (loop $out
    (local.set $x (v128.load64_splat offset=0 (local.get $p)))
    (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $c)))))
    (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $c)))))
    (local.set $a2 (f64x2.add (local.get $a2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $c)))))
    (local.set $a3 (f64x2.add (local.get $a3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $c)))))
    (local.set $c (i32.add (local.get $c) (i32.const 64)))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $out (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=224 (local.get $g) (local.get $a0))
  (v128.store offset=240 (local.get $g) (local.get $a1))
  (v128.store offset=256 (local.get $g) (local.get $a2))
  (v128.store offset=272 (local.get $g) (local.get $a3))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=224 (local.get $v)) (local.get $a0))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=240 (local.get $v)) (local.get $a1))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=256 (local.get $v)) (local.get $a2))))
  (local.set $e (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=272 (local.get $v)) (local.get $a3))))
  ;; both: 4 columns
  (local.set $x (v128.load64_splat offset=288 (local.get $v)))
  (local.set $a0 (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $c))))
  (local.set $a1 (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $c))))
  (local.set $x (v128.load64_splat offset=296 (local.get $v)))
  (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $c)))))
  (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $c)))))
  (local.set $x (v128.load64_splat offset=304 (local.get $v)))
  (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $c)))))
  (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $c)))))
  (local.set $x (v128.load64_splat offset=312 (local.get $v)))
  (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=96 (local.get $c)))))
  (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=112 (local.get $c)))))
  (v128.store offset=288 (local.get $g) (local.get $a0))
  (v128.store offset=304 (local.get $g) (local.get $a1))
  (local.set $e
    (f64x2.add
      (f64x2.add (local.get $e) (f64x2.mul (v128.load offset=288 (local.get $v)) (local.get $a0)))
      (f64x2.mul (v128.load offset=304 (local.get $v)) (local.get $a1))))
  (f64.add (f64x2.extract_lane 0 (local.get $e)) (f64x2.extract_lane 1 (local.get $e))))

;; $u_plain(p, to): THE PARTNER'S PLAIN FIELD (WHOLE.md B7, f; referee `own`, its first loop): the field of j's three
;; charges at i's three sites and of i's at j's, each charge the small cloud inside r_s and a point outside.
;;   p: a row of UNEAR5. to: i's three fields @0 and j's @96, 32 bytes a site.
;; No result. Reads USITE5 and UPASS5's eight words. Writes `to`, and five lines of site pairs at UNB5 + 1024, 80
;; bytes
;; each: the separation x, y, z of i's site less j's, then b1 and b2, two lanes. The lines are i's seat with j's two
;; hydrogens, i's H1 with them, i's H2 with them, i's two hydrogens with j's seat, and the two seats, twice.
(func $u_plain (param $p i32) (param $to i32)
  (local $a i32) (local $b i32) (local $k i32) (local $l i32) (local $h v128) (local $end i32) (local $x v128)
  (local $y v128) (local $z v128) (local $r2 v128) (local $g v128) (local $b1 v128) (local $b2 v128) (local $m v128)
  (local $u v128) (local $q0 v128) (local $q1 v128) (local $b0 v128) (local $c0 v128) (local $w1 v128)
  (local $w2 v128) (local $b3 v128) (local $c3 v128) (local $w4 v128) (local $ix v128) (local $jx v128)
  (local $sx v128) (local $iy v128) (local $jy v128) (local $sy v128) (local $iz v128) (local $jz v128)
  (local $sz v128)
  (local.set $a (i32.add (global.get $USITE5) (i32.mul (i32.const 96) (i32.load offset=0 (local.get $p)))))
  (local.set $b (i32.add (global.get $USITE5) (i32.mul (i32.const 96) (i32.load offset=4 (local.get $p)))))
  (local.set $k (global.get $UPASS5))
  (local.set $l (i32.add (global.get $UNB5) (i32.const 1024)))
  (local.set $h (v128.load64_lane offset=64 1 (local.get $b) (v128.load64_zero offset=32 (local.get $b))))
  (v128.store offset=0 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=0 (local.get $a)) (local.get $h))
      (v128.load64_splat offset=16 (local.get $p))))
  (v128.store offset=80 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=32 (local.get $a)) (local.get $h))
      (v128.load64_splat offset=16 (local.get $p))))
  (v128.store offset=160 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=64 (local.get $a)) (local.get $h))
      (v128.load64_splat offset=16 (local.get $p))))
  (v128.store offset=240 (local.get $l)
    (f64x2.sub
      (f64x2.sub
        (v128.load64_lane offset=64 1 (local.get $a) (v128.load64_zero offset=32 (local.get $a)))
        (v128.load64_splat offset=0 (local.get $b)))
      (v128.load64_splat offset=16 (local.get $p))))
  (v128.store offset=320 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=0 (local.get $a)) (v128.load64_splat offset=0 (local.get $b)))
      (v128.load64_splat offset=16 (local.get $p))))
  (local.set $h (v128.load64_lane offset=72 1 (local.get $b) (v128.load64_zero offset=40 (local.get $b))))
  (v128.store offset=16 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=8 (local.get $a)) (local.get $h))
      (v128.load64_splat offset=24 (local.get $p))))
  (v128.store offset=96 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=40 (local.get $a)) (local.get $h))
      (v128.load64_splat offset=24 (local.get $p))))
  (v128.store offset=176 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=72 (local.get $a)) (local.get $h))
      (v128.load64_splat offset=24 (local.get $p))))
  (v128.store offset=256 (local.get $l)
    (f64x2.sub
      (f64x2.sub
        (v128.load64_lane offset=72 1 (local.get $a) (v128.load64_zero offset=40 (local.get $a)))
        (v128.load64_splat offset=8 (local.get $b)))
      (v128.load64_splat offset=24 (local.get $p))))
  (v128.store offset=336 (local.get $l)
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=8 (local.get $a)) (v128.load64_splat offset=8 (local.get $b)))
      (v128.load64_splat offset=24 (local.get $p))))
  (local.set $h (v128.load64_lane offset=80 1 (local.get $b) (v128.load64_zero offset=48 (local.get $b))))
  (v128.store offset=32 (local.get $l) (f64x2.sub (v128.load64_splat offset=16 (local.get $a)) (local.get $h)))
  (v128.store offset=112 (local.get $l)
    (f64x2.sub (v128.load64_splat offset=48 (local.get $a)) (local.get $h)))
  (v128.store offset=192 (local.get $l)
    (f64x2.sub (v128.load64_splat offset=80 (local.get $a)) (local.get $h)))
  (v128.store offset=272 (local.get $l)
    (f64x2.sub
      (v128.load64_lane offset=80 1 (local.get $a) (v128.load64_zero offset=48 (local.get $a)))
      (v128.load64_splat offset=16 (local.get $b))))
  (v128.store offset=352 (local.get $l)
    (f64x2.sub (v128.load64_splat offset=16 (local.get $a)) (v128.load64_splat offset=16 (local.get $b))))
  (local.set $end (i32.add (local.get $l) (i32.const 400)))
  ;; one pass: a line's b1 and b2
  (loop $line
    (local.set $x (v128.load offset=0 (local.get $l)))
    (local.set $y (v128.load offset=16 (local.get $l)))
    (local.set $z (v128.load offset=32 (local.get $l)))
    (local.set $r2
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
        (f64x2.mul (local.get $z) (local.get $z))))
    (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
    (local.set $b1 (f64x2.mul (local.get $g) (f64x2.sqrt (local.get $g))))
    (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
    (local.set $m (f64x2.lt (local.get $r2) (v128.load64_splat offset=7848 (local.get $k))))
    (if (v128.any_true (local.get $m))
      (then
        (local.set $u (f64x2.mul (local.get $r2) (v128.load64_splat offset=7856 (local.get $k))))
        (local.set $b1
          (v128.bitselect
            (f64x2.mul (v128.load64_splat offset=7864 (local.get $k))
              (f64x2.sub (v128.const f64x2 4.375 4.375)
                (f64x2.mul (local.get $u)
                  (f64x2.sub (v128.const f64x2 5.25 5.25)
                    (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
            (local.get $b1)
            (local.get $m)))
        (local.set $b2
          (v128.bitselect
            (f64x2.mul (v128.load64_splat offset=7872 (local.get $k))
              (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
            (local.get $b2)
            (local.get $m)))))
    (v128.store offset=48 (local.get $l) (local.get $b1))
    (v128.store offset=64 (local.get $l) (local.get $b2))
    (local.set $l (i32.add (local.get $l) (i32.const 80)))
    (br_if $line (i32.lt_u (local.get $l) (local.get $end))))
  (local.set $l (i32.add (global.get $UNB5) (i32.const 1024)))
  ;; each charge's line times (Q b1): p0 and p1 the seat's and a hydrogen's
  (local.set $q0 (v128.load64_splat offset=7880 (local.get $k)))
  (local.set $q1 (v128.load64_splat offset=7888 (local.get $k)))
  (local.set $b0 (f64x2.mul (local.get $q1) (v128.load offset=48 (local.get $l))))
  (local.set $c0 (f64x2.mul (local.get $q0) (v128.load offset=48 (local.get $l))))
  (local.set $w1 (f64x2.mul (local.get $q1) (v128.load offset=128 (local.get $l))))
  (local.set $w2 (f64x2.mul (local.get $q1) (v128.load offset=208 (local.get $l))))
  (local.set $b3 (f64x2.mul (local.get $q0) (v128.load offset=288 (local.get $l))))
  (local.set $c3 (f64x2.mul (local.get $q1) (v128.load offset=288 (local.get $l))))
  (local.set $w4 (f64x2.mul (local.get $q0) (v128.load offset=368 (local.get $l))))
  (local.set $x (f64x2.mul (v128.load offset=80 (local.get $l)) (local.get $w1)))
  (local.set $y (f64x2.mul (v128.load offset=160 (local.get $l)) (local.get $w2)))
  (local.set $ix
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=240 (local.get $l)) (local.get $b3))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (local.set $jx
    (f64x2.neg
      (f64x2.add
        (f64x2.add (f64x2.mul (v128.load offset=0 (local.get $l)) (local.get $c0)) (local.get $x))
        (local.get $y))))
  (local.set $x (f64x2.mul (v128.load offset=0 (local.get $l)) (local.get $b0)))
  (local.set $y (f64x2.mul (v128.load offset=240 (local.get $l)) (local.get $c3)))
  (local.set $sx
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=320 (local.get $l)) (local.get $w4))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (local.set $x (f64x2.mul (v128.load offset=96 (local.get $l)) (local.get $w1)))
  (local.set $y (f64x2.mul (v128.load offset=176 (local.get $l)) (local.get $w2)))
  (local.set $iy
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=256 (local.get $l)) (local.get $b3))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (local.set $jy
    (f64x2.neg
      (f64x2.add
        (f64x2.add (f64x2.mul (v128.load offset=16 (local.get $l)) (local.get $c0)) (local.get $x))
        (local.get $y))))
  (local.set $x (f64x2.mul (v128.load offset=16 (local.get $l)) (local.get $b0)))
  (local.set $y (f64x2.mul (v128.load offset=256 (local.get $l)) (local.get $c3)))
  (local.set $sy
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=336 (local.get $l)) (local.get $w4))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (local.set $x (f64x2.mul (v128.load offset=112 (local.get $l)) (local.get $w1)))
  (local.set $y (f64x2.mul (v128.load offset=192 (local.get $l)) (local.get $w2)))
  (local.set $iz
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=272 (local.get $l)) (local.get $b3))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (local.set $jz
    (f64x2.neg
      (f64x2.add
        (f64x2.add (f64x2.mul (v128.load offset=32 (local.get $l)) (local.get $c0)) (local.get $x))
        (local.get $y))))
  (local.set $x (f64x2.mul (v128.load offset=32 (local.get $l)) (local.get $b0)))
  (local.set $y (f64x2.mul (v128.load offset=272 (local.get $l)) (local.get $c3)))
  (local.set $sz
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=352 (local.get $l)) (local.get $w4))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  ;; s holds i's seat in lane 0 and minus j's in lane 1; i and j their two hydrogens
  (local.set $z (v128.const f64x2 0.0 0.0))
  (v128.store offset=0 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $sx) (local.get $sy)))
  (v128.store offset=16 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $sz) (local.get $z)))
  (v128.store offset=32 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ix) (local.get $iy)))
  (v128.store offset=48 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $iz) (local.get $z)))
  (v128.store offset=64 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ix) (local.get $iy)))
  (v128.store offset=80 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $iz) (local.get $z)))
  (v128.store offset=96 (local.get $to)
    (f64x2.neg (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $sx) (local.get $sy))))
  (v128.store offset=112 (local.get $to)
    (f64x2.neg (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $sz) (local.get $z))))
  (v128.store offset=128 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $jx) (local.get $jy)))
  (v128.store offset=144 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $jz) (local.get $z)))
  (v128.store offset=160 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $jx) (local.get $jy)))
  (v128.store offset=176 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $jz) (local.get $z))))

;; $u_gather(n): WHAT EVERY WATER GATHERS, WHOLE (the doubt's reading, 9f_fit5u.wat): the contacts' sums with the
;; whole field told beside them in UGATH5, and a pair's numbers with its plain field told in UPHI5.
;;   n: the molecules. The pass's sites, fields and waves stand.
;; No result. $u_answer leaves the same two regions after a look with both weights 1.0.
(func $u_gather (param $n i32)
  (local $p i32) (local $end i32) (local $f i32)
  (call $u_contacts (local.get $n))
  (local.set $p (i32.const 0))
  (block $none
    (br_if $none (i32.eq (local.get $p) (local.get $n)))
    (loop $mol
      (call $u_tell
        (i32.add (global.get $UAXIS5) (i32.mul (i32.const 96) (local.get $p)))
        (i32.add (global.get $UFW5) (i32.mul (i32.const 96) (local.get $p)))
        (i32.add (global.get $UGATH5) (i32.mul (i32.const 640) (local.get $p))))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br_if $mol (i32.lt_u (local.get $p) (local.get $n)))))
  (local.set $p (global.get $UNEAR5))
  (local.set $end (i32.load offset=0 (i32.add (global.get $UNROW5) (i32.shl (local.get $n) (i32.const 2)))))
  (local.set $f (global.get $UPHI5))
  (block $done
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (loop $pair
      (call $u_plain (local.get $p) (global.get $UNB5))
      (call $u_tell
        (i32.add (global.get $UAXIS5) (i32.mul (i32.const 96) (i32.load offset=0 (local.get $p))))
        (global.get $UNB5)
        (local.get $f))
      (call $u_tell
        (i32.add (global.get $UAXIS5) (i32.mul (i32.const 96) (i32.load offset=4 (local.get $p))))
        (i32.add (global.get $UNB5) (i32.const 96))
        (i32.add (local.get $f) (i32.const 320)))
      (local.set $f (i32.add (local.get $f) (i32.const 640)))
      (local.set $p (i32.add (local.get $p) (i32.const 288)))
      (br_if $pair (i32.lt_u (local.get $p) (local.get $end))))))

;; ---------------------------------------------------------------------------------------------
;; the bending (WHOLE.md B7; referee, part 6)

;; $u_bend(n, f, step, m): A v FOR EVERY WATER (referee `bend`): on each axis the field times the bending along it.
;;   n: the molecules. f: the fields, one each `step` bytes. m: where the dipoles go, 32 bytes each.
;; No result. Reads UAXIS5 and WU5's three bendings.
(func $u_bend (param $n i32) (param $f i32) (param $step i32) (param $m i32)
  (local $e i32) (local $end i32) (local $a0 f64) (local $a1 f64) (local $a2 f64) (local $x f64) (local $y f64)
  (local $z f64) (local $p v128) (local $q v128) (local $r v128) (local $b i32)
  (local.set $e (global.get $UAXIS5))
  (local.set $end (i32.add (local.get $e) (i32.mul (i32.const 96) (local.get $n))))
  (local.set $a0 (f64.load offset=120 (global.get $WU5)))
  (local.set $a1 (f64.load offset=128 (global.get $WU5)))
  (local.set $a2 (f64.load offset=136 (global.get $WU5)))
  (block $done
    (br_if $done (i32.ge_u (local.get $e) (local.get $end)))
    (local.set $b (global.get $BB5))
    (loop $mol
      (if (i32.load offset=0 (global.get $BT5))
        (then
          (local.set $a0 (f64.load offset=0 (local.get $b)))
          (local.set $a1 (f64.load offset=8 (local.get $b)))
          (local.set $a2 (f64.load offset=16 (local.get $b)))))
      (local.set $b (i32.add (local.get $b) (i32.const 32)))
      (local.set $x (f64.load offset=0 (local.get $f)))
      (local.set $y (f64.load offset=8 (local.get $f)))
      (local.set $z (f64.load offset=16 (local.get $f)))
      (local.set $p
        (f64x2.splat
          (f64.mul (local.get $a0)
            (f64.add
              (f64.add (f64.mul (local.get $x) (f64.load offset=0 (local.get $e)))
                (f64.mul (local.get $y) (f64.load offset=8 (local.get $e))))
              (f64.mul (local.get $z) (f64.load offset=16 (local.get $e)))))))
      (local.set $q
        (f64x2.splat
          (f64.mul (local.get $a1)
            (f64.add
              (f64.add (f64.mul (local.get $x) (f64.load offset=32 (local.get $e)))
                (f64.mul (local.get $y) (f64.load offset=40 (local.get $e))))
              (f64.mul (local.get $z) (f64.load offset=48 (local.get $e)))))))
      (local.set $r
        (f64x2.splat
          (f64.mul (local.get $a2)
            (f64.add
              (f64.add (f64.mul (local.get $x) (f64.load offset=64 (local.get $e)))
                (f64.mul (local.get $y) (f64.load offset=72 (local.get $e))))
              (f64.mul (local.get $z) (f64.load offset=80 (local.get $e)))))))
      (v128.store offset=0 (local.get $m)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (v128.load offset=0 (local.get $e)))
            (f64x2.mul (local.get $q) (v128.load offset=32 (local.get $e))))
          (f64x2.mul (local.get $r) (v128.load offset=64 (local.get $e)))))
      (v128.store offset=16 (local.get $m)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $p) (v128.load offset=16 (local.get $e)))
            (f64x2.mul (local.get $q) (v128.load offset=48 (local.get $e))))
          (f64x2.mul (local.get $r) (v128.load offset=80 (local.get $e)))))
      (local.set $f (i32.add (local.get $f) (local.get $step)))
      (local.set $m (i32.add (local.get $m) (i32.const 32)))
      (local.set $e (i32.add (local.get $e) (i32.const 96)))
      (br_if $mol (i32.lt_u (local.get $e) (local.get $end))))))

;; $u_tensor(n, near, m, g, m0, w): THE BENT SEATS BEND EACH OTHER (WHOLE.md B7, T m; referee `tensor`), and where m0
;; is not 0 the seats' pushes of the set (referee `answer`, the last loop of a set).
;;   n: the molecules. near: 0 the whole field's b1, b2 and b3 of a pair, 1 the near one's. m: the dipoles, 32 bytes a
;;   molecule. g: where their field goes, from 0.0. m0: 0, or the dipoles of the round before m's. w: the set's
;;   weight.
;; No result. Reads UPAIR5 and UPROW5. Writes g, and onto the seats of USLOPE5.
;; Must not break: two pairs stand in the two lanes, and their sums are taken one pair after the other. The lane past
;; an odd last pair reads a row of zeros at UNB5, which moves no bit. Under the cut b1 can round to 0.0 where b2
;; does not: a pair is passed over where its three words are 0.0.
(func $u_tensor (param $n i32) (param $near i32) (param $m i32) (param $g i32) (param $m0 i32) (param $w f64)
  (local $wv v128) (local $p i32) (local $end i32) (local $q i32) (local $x v128) (local $y v128) (local $b1 v128)
  (local $b2 v128) (local $dx v128) (local $dy v128) (local $dz v128) (local $i0 i32) (local $j0 i32) (local $i1 i32)
  (local $j1 i32) (local $a0 i32) (local $a1 i32) (local $ax v128) (local $ay v128) (local $az v128) (local $bx v128)
  (local $by v128) (local $bz v128) (local $ad v128) (local $bd v128) (local $e v128) (local $h v128) (local $z v128)
  (local $s v128) (local $t v128) (local $u v128) (local $b3 v128) (local $gx v128) (local $gy v128) (local $gz v128)
  (call $u_zero (local.get $g) (i32.mul (i32.const 32) (local.get $n)))
  (call $u_zero (global.get $UNB5) (i32.const 96))
  (local.set $near (i32.shl (local.get $near) (i32.const 3)))
  (local.set $wv (f64x2.splat (local.get $w)))
  (local.set $p (global.get $UPAIR5))
  (local.set $end (i32.load offset=0 (i32.add (global.get $UPROW5) (i32.shl (local.get $n) (i32.const 2)))))
  ;; one pass: the pairs at p and q
  (block $done
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (loop $two
      (local.set $q
        (select
          (i32.add (local.get $p) (i32.const 96))
          (global.get $UNB5)
          (i32.lt_u (i32.add (local.get $p) (i32.const 96)) (local.get $end))))
      (local.set $x (v128.load offset=48 (i32.add (local.get $p) (i32.mul (i32.const 2) (local.get $near)))))
      (local.set $y (v128.load offset=48 (i32.add (local.get $q) (i32.mul (i32.const 2) (local.get $near)))))
      (local.set $b1 (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (block $next
        (local.set $b3
          (v128.load64_lane offset=80 1 (i32.add (local.get $q) (local.get $near))
            (v128.load64_zero offset=80 (i32.add (local.get $p) (local.get $near)))))
        (br_if $next
          (i32.eqz (v128.any_true (v128.or (v128.or (local.get $x) (local.get $y)) (local.get $b3)))))
        (local.set $b2
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))
        (local.set $dx
          (v128.load64_lane offset=16 1 (local.get $q) (v128.load64_zero offset=16 (local.get $p))))
        (local.set $dy
          (v128.load64_lane offset=24 1 (local.get $q) (v128.load64_zero offset=24 (local.get $p))))
        (local.set $dz
          (v128.load64_lane offset=32 1 (local.get $q) (v128.load64_zero offset=32 (local.get $p))))
        (local.set $i0 (i32.mul (i32.const 32) (i32.load offset=0 (local.get $p))))
        (local.set $j0 (i32.mul (i32.const 32) (i32.load offset=4 (local.get $p))))
        (local.set $i1 (i32.mul (i32.const 32) (i32.load offset=0 (local.get $q))))
        (local.set $j1 (i32.mul (i32.const 32) (i32.load offset=4 (local.get $q))))
        (local.set $a0 (i32.add (local.get $m) (local.get $i0)))
        (local.set $a1 (i32.add (local.get $m) (local.get $i1)))
        (local.set $ax
          (v128.load64_lane offset=0 1 (local.get $a1) (v128.load64_zero offset=0 (local.get $a0))))
        (local.set $ay
          (v128.load64_lane offset=8 1 (local.get $a1) (v128.load64_zero offset=8 (local.get $a0))))
        (local.set $az
          (v128.load64_lane offset=16 1 (local.get $a1) (v128.load64_zero offset=16 (local.get $a0))))
        (local.set $a0 (i32.add (local.get $m) (local.get $j0)))
        (local.set $a1 (i32.add (local.get $m) (local.get $j1)))
        (local.set $bx
          (v128.load64_lane offset=0 1 (local.get $a1) (v128.load64_zero offset=0 (local.get $a0))))
        (local.set $by
          (v128.load64_lane offset=8 1 (local.get $a1) (v128.load64_zero offset=8 (local.get $a0))))
        (local.set $bz
          (v128.load64_lane offset=16 1 (local.get $a1) (v128.load64_zero offset=16 (local.get $a0))))
        (local.set $ad
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $ax) (local.get $dx)) (f64x2.mul (local.get $ay) (local.get $dy)))
            (f64x2.mul (local.get $az) (local.get $dz))))
        (local.set $bd
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $bx) (local.get $dx)) (f64x2.mul (local.get $by) (local.get $dy)))
            (f64x2.mul (local.get $bz) (local.get $dz))))
        (local.set $e (f64x2.mul (local.get $b2) (local.get $bd)))
        (local.set $h (f64x2.mul (local.get $b2) (local.get $ad)))
        (local.set $x
          (f64x2.sub (f64x2.mul (local.get $e) (local.get $dx)) (f64x2.mul (local.get $b1) (local.get $bx))))
        (local.set $y
          (f64x2.sub (f64x2.mul (local.get $e) (local.get $dy)) (f64x2.mul (local.get $b1) (local.get $by))))
        (local.set $z
          (f64x2.sub (f64x2.mul (local.get $e) (local.get $dz)) (f64x2.mul (local.get $b1) (local.get $bz))))
        (local.set $a0 (i32.add (local.get $g) (local.get $i0)))
        (v128.store offset=0 (local.get $a0)
          (f64x2.add (v128.load offset=0 (local.get $a0))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))))
        (f64.store offset=16 (local.get $a0)
          (f64.add (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 0 (local.get $z))))
        (local.set $s
          (f64x2.sub (f64x2.mul (local.get $h) (local.get $dx)) (f64x2.mul (local.get $b1) (local.get $ax))))
        (local.set $t
          (f64x2.sub (f64x2.mul (local.get $h) (local.get $dy)) (f64x2.mul (local.get $b1) (local.get $ay))))
        (local.set $u
          (f64x2.sub (f64x2.mul (local.get $h) (local.get $dz)) (f64x2.mul (local.get $b1) (local.get $az))))
        (local.set $a0 (i32.add (local.get $g) (local.get $j0)))
        (v128.store offset=0 (local.get $a0)
          (f64x2.add (v128.load offset=0 (local.get $a0))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s) (local.get $t))))
        (f64.store offset=16 (local.get $a0)
          (f64.add (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 0 (local.get $u))))
        (local.set $a0 (i32.add (local.get $g) (local.get $i1)))
        (v128.store offset=0 (local.get $a0)
          (f64x2.add (v128.load offset=0 (local.get $a0))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
        (f64.store offset=16 (local.get $a0)
          (f64.add (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 1 (local.get $z))))
        (local.set $a0 (i32.add (local.get $g) (local.get $j1)))
        (v128.store offset=0 (local.get $a0)
          (f64x2.add (v128.load offset=0 (local.get $a0))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s) (local.get $t))))
        (f64.store offset=16 (local.get $a0)
          (f64.add (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 1 (local.get $u))))
        ;; the pushes: those of u = m0 + m on each other less those of m on each other
        (br_if $next (i32.eqz (local.get $m0)))
        (local.set $t
          (f64x2.sub
            (f64x2.mul (local.get $b2)
              (f64x2.add
                (f64x2.add (f64x2.mul (local.get $ax) (local.get $bx)) (f64x2.mul (local.get $ay) (local.get $by)))
                (f64x2.mul (local.get $az) (local.get $bz))))
            (f64x2.mul (f64x2.mul (local.get $b3) (local.get $ad)) (local.get $bd))))
        (local.set $gx
          (f64x2.add
            (f64x2.mul (local.get $b2)
              (f64x2.add (f64x2.mul (local.get $bd) (local.get $ax)) (f64x2.mul (local.get $ad) (local.get $bx))))
            (f64x2.mul (local.get $t) (local.get $dx))))
        (local.set $gy
          (f64x2.add
            (f64x2.mul (local.get $b2)
              (f64x2.add (f64x2.mul (local.get $bd) (local.get $ay)) (f64x2.mul (local.get $ad) (local.get $by))))
            (f64x2.mul (local.get $t) (local.get $dy))))
        (local.set $gz
          (f64x2.add
            (f64x2.mul (local.get $b2)
              (f64x2.add (f64x2.mul (local.get $bd) (local.get $az)) (f64x2.mul (local.get $ad) (local.get $bz))))
            (f64x2.mul (local.get $t) (local.get $dz))))
        (local.set $a0 (i32.add (local.get $m0) (local.get $i0)))
        (local.set $a1 (i32.add (local.get $m0) (local.get $i1)))
        (local.set $ax
          (f64x2.add
            (v128.load64_lane offset=0 1 (local.get $a1) (v128.load64_zero offset=0 (local.get $a0)))
            (local.get $ax)))
        (local.set $ay
          (f64x2.add
            (v128.load64_lane offset=8 1 (local.get $a1) (v128.load64_zero offset=8 (local.get $a0)))
            (local.get $ay)))
        (local.set $az
          (f64x2.add
            (v128.load64_lane offset=16 1 (local.get $a1) (v128.load64_zero offset=16 (local.get $a0)))
            (local.get $az)))
        (local.set $a0 (i32.add (local.get $m0) (local.get $j0)))
        (local.set $a1 (i32.add (local.get $m0) (local.get $j1)))
        (local.set $bx
          (f64x2.add
            (v128.load64_lane offset=0 1 (local.get $a1) (v128.load64_zero offset=0 (local.get $a0)))
            (local.get $bx)))
        (local.set $by
          (f64x2.add
            (v128.load64_lane offset=8 1 (local.get $a1) (v128.load64_zero offset=8 (local.get $a0)))
            (local.get $by)))
        (local.set $bz
          (f64x2.add
            (v128.load64_lane offset=16 1 (local.get $a1) (v128.load64_zero offset=16 (local.get $a0)))
            (local.get $bz)))
        (local.set $ad
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $ax) (local.get $dx)) (f64x2.mul (local.get $ay) (local.get $dy)))
            (f64x2.mul (local.get $az) (local.get $dz))))
        (local.set $bd
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $bx) (local.get $dx)) (f64x2.mul (local.get $by) (local.get $dy)))
            (f64x2.mul (local.get $bz) (local.get $dz))))
        (local.set $t
          (f64x2.sub
            (f64x2.mul (local.get $b2)
              (f64x2.add
                (f64x2.add (f64x2.mul (local.get $ax) (local.get $bx)) (f64x2.mul (local.get $ay) (local.get $by)))
                (f64x2.mul (local.get $az) (local.get $bz))))
            (f64x2.mul (f64x2.mul (local.get $b3) (local.get $ad)) (local.get $bd))))
        (local.set $gx
          (f64x2.mul (local.get $wv)
            (f64x2.sub
              (f64x2.add
                (f64x2.mul (local.get $b2)
                  (f64x2.add (f64x2.mul (local.get $bd) (local.get $ax))
                    (f64x2.mul (local.get $ad) (local.get $bx))))
                (f64x2.mul (local.get $t) (local.get $dx)))
              (local.get $gx))))
        (local.set $gy
          (f64x2.mul (local.get $wv)
            (f64x2.sub
              (f64x2.add
                (f64x2.mul (local.get $b2)
                  (f64x2.add (f64x2.mul (local.get $bd) (local.get $ay))
                    (f64x2.mul (local.get $ad) (local.get $by))))
                (f64x2.mul (local.get $t) (local.get $dy)))
              (local.get $gy))))
        (local.set $gz
          (f64x2.mul (local.get $wv)
            (f64x2.sub
              (f64x2.add
                (f64x2.mul (local.get $b2)
                  (f64x2.add (f64x2.mul (local.get $bd) (local.get $az))
                    (f64x2.mul (local.get $ad) (local.get $bz))))
                (f64x2.mul (local.get $t) (local.get $dz)))
              (local.get $gz))))
        (local.set $x (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gx) (local.get $gy)))
        (local.set $a0 (i32.add (global.get $USLOPE5) (i32.mul (i32.const 3) (local.get $i0))))
        (v128.store offset=0 (local.get $a0) (f64x2.add (v128.load offset=0 (local.get $a0)) (local.get $x)))
        (f64.store offset=16 (local.get $a0)
          (f64.add (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 0 (local.get $gz))))
        (local.set $a0 (i32.add (global.get $USLOPE5) (i32.mul (i32.const 3) (local.get $j0))))
        (v128.store offset=0 (local.get $a0) (f64x2.sub (v128.load offset=0 (local.get $a0)) (local.get $x)))
        (f64.store offset=16 (local.get $a0)
          (f64.sub (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 0 (local.get $gz))))
        (local.set $x
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gx) (local.get $gy)))
        (local.set $a0 (i32.add (global.get $USLOPE5) (i32.mul (i32.const 3) (local.get $i1))))
        (v128.store offset=0 (local.get $a0) (f64x2.add (v128.load offset=0 (local.get $a0)) (local.get $x)))
        (f64.store offset=16 (local.get $a0)
          (f64.add (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 1 (local.get $gz))))
        (local.set $a0 (i32.add (global.get $USLOPE5) (i32.mul (i32.const 3) (local.get $j1))))
        (v128.store offset=0 (local.get $a0) (f64x2.sub (v128.load offset=0 (local.get $a0)) (local.get $x)))
        (f64.store offset=16 (local.get $a0)
          (f64.sub (f64.load offset=16 (local.get $a0)) (f64x2.extract_lane 1 (local.get $gz)))))
      (local.set $p (i32.add (local.get $p) (i32.const 192)))
      (br_if $two (i32.lt_u (local.get $p) (local.get $end))))))

;; $u_waters(n, f, m, g, to, w, first, waved, thirds, ec, eb) -> f64 f64: EACH WATER'S ANSWER TO ONE FIELD (WHOLE.md
;; B7; referee `answer`, the loop over a set's molecules): the energies, the axes' turning, the numbers and their
;; square, and P, the push on the field.
;;   n: the molecules. f: the set's fields, 96 bytes a molecule. m, g: the set's dipoles and their fields, order 0.
;;   to: where P goes. w: the set's weight. first: 1 for set 0, whose energies join. waved: 1 where the field holds
;;   waves, so that the own clouds' part turns. thirds: 1 where the near third stands. ec, eb: the energies so far.
;; Result: the near third's energy and the bending's. Writes UGATH5, UTURN5 and `to`.
(func $u_waters (param $n i32) (param $f i32) (param $m i32) (param $g i32) (param $to i32) (param $w f64)
  (param $first i32) (param $waved i32) (param $thirds i32) (param $ec f64) (param $eb f64) (result f64 f64)
  (local $e i32) (local $end i32) (local $r i32) (local $v i32) (local $k i32) (local $wv v128) (local $ox v128)
  (local $oz v128) (local $two_rounds v128) (local $fx v128) (local $fz v128) (local $gx v128) (local $gz v128)
  (local $hx v128) (local $hz v128) (local $mx v128) (local $mz v128) (local $x v128) (local $y v128) (local $z v128)
  (local $sa f64) (local $sb f64) (local $sc f64) (local $a v128) (local $b v128) (local $p v128) (local $q v128)
  (local $s v128) (local $t v128) (local $px v128) (local $pz v128) (local $qx v128) (local $qz v128) (local $sx v128)
  (local $sz v128)
  (local.set $e (global.get $UAXIS5))
  (local.set $end (i32.add (local.get $e) (i32.mul (i32.const 96) (local.get $n))))
  (local.set $r (global.get $UTURN5))
  (local.set $v (global.get $UGATH5))
  (local.set $k (global.get $UNB5))
  (call $u_zero (local.get $k) (i32.const 96))
  (local.set $wv (f64x2.splat (local.get $w)))
  (local.set $ox (v128.load64_splat offset=7896 (global.get $UPASS5)))
  (local.set $oz (v128.load64_splat offset=7904 (global.get $UPASS5)))
  (local.set $two_rounds
    (i64x2.splat
      (i64.extend_i32_s
        (i32.sub (i32.const 0)
          (i32.eq (i32.and (i32.load offset=16 (global.get $WU5)) (i32.const 8192)) (i32.const 0))))))
  (block $done
    (br_if $done (i32.ge_u (local.get $e) (local.get $end)))
    (loop $mol
      ;; 1. the field F, G0, G1 and the dipoles m0, m1, m2
      (local.set $fx (v128.load offset=0 (local.get $f)))
      (local.set $fz (v128.load offset=16 (local.get $f)))
      (local.set $gx (v128.load offset=0 (local.get $g)))
      (local.set $gz (v128.load offset=16 (local.get $g)))
      (local.set $hx (v128.load offset=46080 (local.get $g)))
      (local.set $hz (v128.load offset=46096 (local.get $g)))
      (local.set $mx (v128.load offset=0 (local.get $m)))
      (local.set $mz (v128.load offset=16 (local.get $m)))
      (if (local.get $first)
        (then
          (local.set $x (f64x2.mul (local.get $mx) (local.get $fx)))
          (local.set $y (f64x2.mul (local.get $mx) (local.get $gx)))
          (local.set $z (f64x2.mul (local.get $mx) (local.get $hx)))
          (local.set $x
            (f64x2.add
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
          (local.set $y
            (f64x2.mul (local.get $mz)
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $fz) (local.get $gz))))
          (local.set $sa
            (f64.add (f64x2.extract_lane 0 (local.get $x))
              (f64.mul (f64x2.extract_lane 0 (local.get $mz)) (f64x2.extract_lane 0 (local.get $fz)))))
          (local.set $sb
            (f64.add (f64x2.extract_lane 1 (local.get $x))
              (f64.mul (f64x2.extract_lane 0 (local.get $mz)) (f64x2.extract_lane 0 (local.get $gz)))))
          (local.set $sc
            (f64.add
              (f64.add (f64x2.extract_lane 0 (local.get $z)) (f64x2.extract_lane 1 (local.get $z)))
              (f64.mul (f64x2.extract_lane 0 (local.get $mz)) (f64x2.extract_lane 0 (local.get $hz)))))
          (local.set $eb
            (f64.sub (local.get $eb)
              (f64.mul (f64.const 0.5) (f64.add (f64.add (local.get $sa) (local.get $sb)) (local.get $sc)))))))
      (local.set $hx (f64x2.add (local.get $gx) (local.get $hx)))
      (local.set $hz (f64x2.add (local.get $gz) (local.get $hz)))
      ;; 2. the three axes' slopes: x = al (F.e), y = al (h.e), z = al (G0.e), the last 0.0 with one round
      (local.set $x (f64x2.add (local.get $fx) (local.get $hx)))
      (local.set $z (f64x2.add (local.get $fz) (local.get $hz)))
      (local.set $a (v128.load offset=0 (local.get $e)))
      (local.set $b (v128.load64_zero offset=16 (local.get $e)))
      (local.set $p (f64x2.mul (local.get $fx) (local.get $a)))
      (local.set $q (f64x2.mul (local.get $hx) (local.get $a)))
      (local.set $p
        (f64x2.add
          (f64x2.add
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))
          (f64x2.mul
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $fz) (local.get $hz))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $b) (local.get $b)))))
      (local.set $p (f64x2.mul (local.get $p) (v128.load64_splat offset=120 (global.get $WU5))))
      (local.set $q (f64x2.mul (local.get $gx) (local.get $a)))
      (local.set $q
        (f64x2.splat
          (f64.mul (f64.load offset=120 (global.get $WU5))
            (f64.add
              (f64.add (f64x2.extract_lane 0 (local.get $q)) (f64x2.extract_lane 1 (local.get $q)))
              (f64.mul (f64x2.extract_lane 0 (local.get $gz)) (f64x2.extract_lane 0 (local.get $b)))))))
      (local.set $q (v128.and (local.get $q) (local.get $two_rounds)))
      (local.set $s (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $p)))
      (local.set $t
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $p)))
      (v128.store offset=0 (local.get $r)
        (f64x2.sub (v128.load offset=0 (local.get $r))
          (f64x2.mul (local.get $wv)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $s) (local.get $x)) (f64x2.mul (local.get $t) (local.get $fx)))
              (f64x2.mul (local.get $q) (local.get $gx))))))
      (v128.store offset=16 (local.get $r)
        (f64x2.sub (v128.load offset=16 (local.get $r))
          (f64x2.mul (local.get $wv)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $s) (local.get $z)) (f64x2.mul (local.get $t) (local.get $fz)))
              (f64x2.mul (local.get $q) (local.get $gz))))))
      (local.set $a (v128.load offset=32 (local.get $e)))
      (local.set $b (v128.load64_zero offset=48 (local.get $e)))
      (local.set $p (f64x2.mul (local.get $fx) (local.get $a)))
      (local.set $q (f64x2.mul (local.get $hx) (local.get $a)))
      (local.set $p
        (f64x2.add
          (f64x2.add
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))
          (f64x2.mul
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $fz) (local.get $hz))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $b) (local.get $b)))))
      (local.set $p (f64x2.mul (local.get $p) (v128.load64_splat offset=128 (global.get $WU5))))
      (local.set $q (f64x2.mul (local.get $gx) (local.get $a)))
      (local.set $q
        (f64x2.splat
          (f64.mul (f64.load offset=128 (global.get $WU5))
            (f64.add
              (f64.add (f64x2.extract_lane 0 (local.get $q)) (f64x2.extract_lane 1 (local.get $q)))
              (f64.mul (f64x2.extract_lane 0 (local.get $gz)) (f64x2.extract_lane 0 (local.get $b)))))))
      (local.set $q (v128.and (local.get $q) (local.get $two_rounds)))
      (local.set $s (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $p)))
      (local.set $t
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $p)))
      (v128.store offset=32 (local.get $r)
        (f64x2.sub (v128.load offset=32 (local.get $r))
          (f64x2.mul (local.get $wv)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $s) (local.get $x)) (f64x2.mul (local.get $t) (local.get $fx)))
              (f64x2.mul (local.get $q) (local.get $gx))))))
      (v128.store offset=48 (local.get $r)
        (f64x2.sub (v128.load offset=48 (local.get $r))
          (f64x2.mul (local.get $wv)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $s) (local.get $z)) (f64x2.mul (local.get $t) (local.get $fz)))
              (f64x2.mul (local.get $q) (local.get $gz))))))
      (local.set $a (v128.load offset=64 (local.get $e)))
      (local.set $b (v128.load64_zero offset=80 (local.get $e)))
      (local.set $p (f64x2.mul (local.get $fx) (local.get $a)))
      (local.set $q (f64x2.mul (local.get $hx) (local.get $a)))
      (local.set $p
        (f64x2.add
          (f64x2.add
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))
          (f64x2.mul
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $fz) (local.get $hz))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $b) (local.get $b)))))
      (local.set $p (f64x2.mul (local.get $p) (v128.load64_splat offset=136 (global.get $WU5))))
      (local.set $q (f64x2.mul (local.get $gx) (local.get $a)))
      (local.set $q
        (f64x2.splat
          (f64.mul (f64.load offset=136 (global.get $WU5))
            (f64.add
              (f64.add (f64x2.extract_lane 0 (local.get $q)) (f64x2.extract_lane 1 (local.get $q)))
              (f64.mul (f64x2.extract_lane 0 (local.get $gz)) (f64x2.extract_lane 0 (local.get $b)))))))
      (local.set $q (v128.and (local.get $q) (local.get $two_rounds)))
      (local.set $s (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $p)))
      (local.set $t
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $p)))
      (v128.store offset=64 (local.get $r)
        (f64x2.sub (v128.load offset=64 (local.get $r))
          (f64x2.mul (local.get $wv)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $s) (local.get $x)) (f64x2.mul (local.get $t) (local.get $fx)))
              (f64x2.mul (local.get $q) (local.get $gx))))))
      (v128.store offset=80 (local.get $r)
        (f64x2.sub (v128.load offset=80 (local.get $r))
          (f64x2.mul (local.get $wv)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $s) (local.get $z)) (f64x2.mul (local.get $t) (local.get $fz)))
              (f64x2.mul (local.get $q) (local.get $gz))))))
      ;; 3. the numbers, the square and the slopes; T stays 0.0 without the near third
      (if (local.get $thirds)
        (then
          (call $u_tell (local.get $e) (local.get $f) (local.get $v))
          (local.set $sa
            (call $u_square (global.get $UTAB5) (local.get $v) (i32.add (local.get $k) (i32.const 384))))
          (if (local.get $first)
            (then
              (local.set $ec (f64.add (local.get $ec) (f64.mul (f64.const 0.5) (local.get $sa))))))
          (v128.store offset=320 (local.get $v)
            (f64x2.add (v128.load offset=320 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=384 (local.get $k)))))
          (v128.store offset=336 (local.get $v)
            (f64x2.add (v128.load offset=336 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=400 (local.get $k)))))
          (v128.store offset=352 (local.get $v)
            (f64x2.add (v128.load offset=352 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=416 (local.get $k)))))
          (v128.store offset=368 (local.get $v)
            (f64x2.add (v128.load offset=368 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=432 (local.get $k)))))
          (v128.store offset=384 (local.get $v)
            (f64x2.add (v128.load offset=384 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=448 (local.get $k)))))
          (v128.store offset=400 (local.get $v)
            (f64x2.add (v128.load offset=400 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=464 (local.get $k)))))
          (v128.store offset=448 (local.get $v)
            (f64x2.add (v128.load offset=448 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=512 (local.get $k)))))
          (v128.store offset=464 (local.get $v)
            (f64x2.add (v128.load offset=464 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=528 (local.get $k)))))
          (v128.store offset=480 (local.get $v)
            (f64x2.add (v128.load offset=480 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=544 (local.get $k)))))
          (v128.store offset=496 (local.get $v)
            (f64x2.add (v128.load offset=496 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=560 (local.get $k)))))
          (v128.store offset=544 (local.get $v)
            (f64x2.add (v128.load offset=544 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=608 (local.get $k)))))
          (v128.store offset=560 (local.get $v)
            (f64x2.add (v128.load offset=560 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=624 (local.get $k)))))
          (v128.store offset=576 (local.get $v)
            (f64x2.add (v128.load offset=576 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=640 (local.get $k)))))
          (f64.store offset=416 (local.get $v)
            (f64.add (f64.load offset=416 (local.get $v))
              (f64.mul (local.get $w) (f64.load offset=480 (local.get $k)))))
          (v128.store offset=608 (local.get $v)
            (f64x2.add (v128.load offset=608 (local.get $v))
              (f64x2.mul (local.get $wv) (v128.load offset=672 (local.get $k)))))
          (f64.store offset=624 (local.get $v)
            (f64.add (f64.load offset=624 (local.get $v))
              (f64.mul (local.get $w) (f64.load offset=688 (local.get $k)))))
          (call $u_untell
            (local.get $e)
            (local.get $f)
            (i32.add (local.get $k) (i32.const 384))
            (local.get $wv)
            (local.get $r)
            (local.get $k))))
      ;; 4. P: the bent seat's dipole less T, and minus T at the hydrogens
      (local.set $px
        (f64x2.mul (local.get $wv)
          (f64x2.sub
            (f64x2.add (f64x2.add (local.get $mx) (v128.load offset=46080 (local.get $m)))
              (v128.load offset=92160 (local.get $m)))
            (v128.load offset=0 (local.get $k)))))
      (local.set $pz
        (f64x2.mul (local.get $wv)
          (f64x2.sub
            (f64x2.add (f64x2.add (local.get $mz) (v128.load offset=46096 (local.get $m)))
              (v128.load offset=92176 (local.get $m)))
            (v128.load offset=16 (local.get $k)))))
      (local.set $qx (f64x2.neg (f64x2.mul (local.get $wv) (v128.load offset=32 (local.get $k)))))
      (local.set $qz (f64x2.neg (f64x2.mul (local.get $wv) (v128.load offset=48 (local.get $k)))))
      (local.set $sx (f64x2.neg (f64x2.mul (local.get $wv) (v128.load offset=64 (local.get $k)))))
      (local.set $sz (f64x2.neg (f64x2.mul (local.get $wv) (v128.load offset=80 (local.get $k)))))
      (v128.store offset=0 (local.get $to) (local.get $px))
      (v128.store offset=16 (local.get $to) (local.get $pz))
      (v128.store offset=32 (local.get $to) (local.get $qx))
      (v128.store offset=48 (local.get $to) (local.get $qz))
      (v128.store offset=64 (local.get $to) (local.get $sx))
      (v128.store offset=80 (local.get $to) (local.get $sz))
      ;; 5. the own clouds that the waves hold are a constant on the axes, so P turns them
      (if (local.get $waved)
        (then
          (v128.store offset=64 (local.get $r)
            (f64x2.add (v128.load offset=64 (local.get $r))
              (f64x2.mul (local.get $oz)
                (f64x2.add (f64x2.add (local.get $px) (local.get $qx)) (local.get $sx)))))
          (v128.store offset=80 (local.get $r)
            (f64x2.add (v128.load offset=80 (local.get $r))
              (f64x2.mul (local.get $oz)
                (f64x2.add (f64x2.add (local.get $pz) (local.get $qz)) (local.get $sz)))))
          (v128.store offset=0 (local.get $r)
            (f64x2.add (v128.load offset=0 (local.get $r))
              (f64x2.mul (local.get $ox) (f64x2.sub (local.get $qx) (local.get $sx)))))
          (v128.store offset=16 (local.get $r)
            (f64x2.add (v128.load offset=16 (local.get $r))
              (f64x2.mul (local.get $ox) (f64x2.sub (local.get $qz) (local.get $sz)))))))
      (local.set $f (i32.add (local.get $f) (i32.const 96)))
      (local.set $to (i32.add (local.get $to) (i32.const 96)))
      (local.set $r (i32.add (local.get $r) (i32.const 96)))
      (local.set $m (i32.add (local.get $m) (i32.const 32)))
      (local.set $g (i32.add (local.get $g) (i32.const 32)))
      (local.set $v (i32.add (local.get $v) (i32.const 640)))
      (local.set $e (i32.add (local.get $e) (i32.const 96)))
      (br_if $mol (i32.lt_u (local.get $e) (local.get $end)))))
  (local.get $ec)
  (local.get $eb))

;; ---------------------------------------------------------------------------------------------
;; the pairs with a contact again: the own part off, and every slope (WHOLE.md B7; referee `own`)

;; $u_contact_slopes(p, y, e, r, g, t, ag, at, rg, rt): THE SLOPES OF ONE WATER'S TWO CONTACTS (referee `own`, the
;; contacts), a hydrogen a lane, the first one's pushes taken first.
;;   p, y: the giver's places and axes. e: the taker's axes. r: the donation. g, t: the giver's and the taker's
;;   coefficients. ag, at: their rows of UATOM5. rg, rt: their rows of UTURN5.
;; No result. Reads UPASS5's one over the arm.
(func $u_contact_slopes (param $p i32) (param $y i32) (param $e i32) (param $r i32) (param $g i32) (param $t i32)
  (param $ag i32) (param $at i32) (param $rg i32) (param $rt i32)
  (local $ka v128) (local $ux v128) (local $uy v128) (local $uz v128) (local $il v128) (local $s v128)
  (local $ax v128) (local $ay v128) (local $az v128) (local $c v128) (local $z v128) (local $x v128) (local $y1 v128)
  (local $o v128) (local $g6 v128) (local $g7 v128) (local $oy v128) (local $tc v128) (local $p1 v128)
  (local $x1 v128) (local $q v128) (local $tz v128) (local $tx v128) (local $ty v128) (local $tg v128)
  (local $ta v128) (local $wx v128) (local $wy v128) (local $wz v128) (local $k v128) (local $dx v128)
  (local $dy v128) (local $dz v128) (local $ex v128) (local $ey v128) (local $ez v128)
  ;; 1. the arms, the line and its cosines, as $u_give has them: c, p on the taker's z, x, y1, and o on the giver's y
  (local.set $ka (v128.load64_splat offset=7840 (global.get $UPASS5)))
  (local.set $ux (v128.load offset=0 (local.get $r)))
  (local.set $uy (v128.load offset=16 (local.get $r)))
  (local.set $uz (v128.load offset=32 (local.get $r)))
  (local.set $il (v128.load offset=48 (local.get $r)))
  (local.set $s (v128.load offset=64 (local.get $r)))
  (local.set $ax
    (f64x2.mul
      (f64x2.sub
        (v128.load64_lane offset=64 1 (local.get $p) (v128.load64_zero offset=32 (local.get $p)))
        (v128.load64_splat offset=0 (local.get $p)))
      (local.get $ka)))
  (local.set $ay
    (f64x2.mul
      (f64x2.sub
        (v128.load64_lane offset=72 1 (local.get $p) (v128.load64_zero offset=40 (local.get $p)))
        (v128.load64_splat offset=8 (local.get $p)))
      (local.get $ka)))
  (local.set $az
    (f64x2.mul
      (f64x2.sub
        (v128.load64_lane offset=80 1 (local.get $p) (v128.load64_zero offset=48 (local.get $p)))
        (v128.load64_splat offset=16 (local.get $p)))
      (local.get $ka)))
  (local.set $c
    (f64x2.neg
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $ux) (local.get $ax)) (f64x2.mul (local.get $uy) (local.get $ay)))
        (f64x2.mul (local.get $uz) (local.get $az)))))
  (local.set $z
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $ux) (v128.load64_splat offset=64 (local.get $e)))
        (f64x2.mul (local.get $uy) (v128.load64_splat offset=72 (local.get $e))))
      (f64x2.mul (local.get $uz) (v128.load64_splat offset=80 (local.get $e)))))
  (local.set $x
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $ux) (v128.load64_splat offset=0 (local.get $e)))
        (f64x2.mul (local.get $uy) (v128.load64_splat offset=8 (local.get $e))))
      (f64x2.mul (local.get $uz) (v128.load64_splat offset=16 (local.get $e)))))
  (local.set $y1
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $ux) (v128.load64_splat offset=32 (local.get $e)))
        (f64x2.mul (local.get $uy) (v128.load64_splat offset=40 (local.get $e))))
      (f64x2.mul (local.get $uz) (v128.load64_splat offset=48 (local.get $e)))))
  (local.set $o
    (f64x2.neg
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $ux) (v128.load64_splat offset=32 (local.get $y)))
          (f64x2.mul (local.get $uy) (v128.load64_splat offset=40 (local.get $y))))
        (f64x2.mul (local.get $uz) (v128.load64_splat offset=48 (local.get $y))))))
  ;; 2. the giver's four coefficients, a sum for hydrogen 1 and a difference for hydrogen 2, and T with its slopes
  (local.set $g6 (f64x2.mul (v128.load64_splat offset=48 (local.get $t)) (local.get $z)))
  (local.set $g7 (f64x2.mul (v128.load64_splat offset=56 (local.get $t)) (local.get $x)))
  (local.set $oy
    (f64x2.add (v128.load64_splat offset=232 (local.get $g))
      (v128.xor (v128.load64_splat offset=296 (local.get $g)) (v128.const i64x2 0 0x8000000000000000))))
  (local.set $tc
    (f64x2.add
      (f64x2.add
        (f64x2.add
          (f64x2.add
            (f64x2.add (v128.load64_splat offset=8 (local.get $g))
              (v128.xor (v128.load64_splat offset=136 (local.get $g)) (v128.const i64x2 0 0x8000000000000000)))
            (v128.load64_splat offset=32 (local.get $t)))
          (f64x2.mul (v128.load64_splat offset=64 (local.get $t)) (local.get $z)))
        (f64x2.mul (v128.load64_splat offset=168 (local.get $t)) (local.get $x)))
      (f64x2.mul (v128.load64_splat offset=248 (local.get $t)) (local.get $y1))))
  (local.set $p1
    (f64x2.add
      (f64x2.add
        (f64x2.add
          (f64x2.add
            (f64x2.add (v128.load64_splat offset=16 (local.get $g))
              (v128.xor (v128.load64_splat offset=144 (local.get $g)) (v128.const i64x2 0 0x8000000000000000)))
            (v128.load64_splat offset=40 (local.get $t)))
          (local.get $g6))
        (f64x2.mul (v128.load64_splat offset=160 (local.get $t)) (local.get $x)))
      (f64x2.mul (v128.load64_splat offset=240 (local.get $t)) (local.get $y1))))
  (local.set $x1
    (f64x2.add
      (f64x2.add (v128.load64_splat offset=152 (local.get $t)) (local.get $g7))
      (f64x2.mul (v128.load64_splat offset=288 (local.get $t)) (local.get $y1))))
  (local.set $q
    (f64x2.add
      (f64x2.add
        (f64x2.add
          (f64x2.add (v128.load64_splat offset=0 (local.get $g))
            (v128.xor (v128.load64_splat offset=128 (local.get $g)) (v128.const i64x2 0 0x8000000000000000)))
          (v128.load64_splat offset=24 (local.get $t)))
        (f64x2.mul (local.get $c) (local.get $tc)))
      (f64x2.mul (local.get $z) (local.get $p1))))
  (local.set $q
    (f64x2.add
      (f64x2.add (f64x2.add (local.get $q) (f64x2.mul (local.get $x) (local.get $x1)))
        (f64x2.mul (v128.load64_splat offset=224 (local.get $t)) (local.get $y1)))
      (f64x2.mul (local.get $oy) (local.get $o))))
  (local.set $tz
    (f64x2.mul (local.get $s)
      (f64x2.add (f64x2.add (local.get $p1) (local.get $g6))
        (f64x2.mul (v128.load64_splat offset=64 (local.get $t)) (local.get $c)))))
  (local.set $tx
    (f64x2.mul (local.get $s)
      (f64x2.add
        (f64x2.add (f64x2.add (local.get $x1) (local.get $g7))
          (f64x2.mul (v128.load64_splat offset=160 (local.get $t)) (local.get $z)))
        (f64x2.mul (v128.load64_splat offset=168 (local.get $t)) (local.get $c)))))
  (local.set $ty
    (f64x2.mul (local.get $s)
      (f64x2.add
        (f64x2.add
          (f64x2.add (v128.load64_splat offset=224 (local.get $t))
            (f64x2.mul (v128.load64_splat offset=240 (local.get $t)) (local.get $z)))
          (f64x2.mul (v128.load64_splat offset=248 (local.get $t)) (local.get $c)))
        (f64x2.mul (v128.load64_splat offset=288 (local.get $t)) (local.get $x)))))
  (local.set $tg (f64x2.mul (local.get $s) (local.get $oy)))
  (local.set $ta (f64x2.mul (local.get $s) (local.get $tc)))
  ;; 3. the slope on the line, w, and D = k u + il w; E the giver's arm's
  (local.set $wx
    (f64x2.sub
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $tz) (v128.load64_splat offset=64 (local.get $e)))
          (f64x2.mul (local.get $tx) (v128.load64_splat offset=0 (local.get $e))))
        (f64x2.mul (local.get $ty) (v128.load64_splat offset=32 (local.get $e))))
      (f64x2.add (f64x2.mul (local.get $ta) (local.get $ax))
        (f64x2.mul (local.get $tg) (v128.load64_splat offset=32 (local.get $y))))))
  (local.set $wy
    (f64x2.sub
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $tz) (v128.load64_splat offset=72 (local.get $e)))
          (f64x2.mul (local.get $tx) (v128.load64_splat offset=8 (local.get $e))))
        (f64x2.mul (local.get $ty) (v128.load64_splat offset=40 (local.get $e))))
      (f64x2.add (f64x2.mul (local.get $ta) (local.get $ay))
        (f64x2.mul (local.get $tg) (v128.load64_splat offset=40 (local.get $y))))))
  (local.set $wz
    (f64x2.sub
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $tz) (v128.load64_splat offset=80 (local.get $e)))
          (f64x2.mul (local.get $tx) (v128.load64_splat offset=16 (local.get $e))))
        (f64x2.mul (local.get $ty) (v128.load64_splat offset=48 (local.get $e))))
      (f64x2.add (f64x2.mul (local.get $ta) (local.get $az))
        (f64x2.mul (local.get $tg) (v128.load64_splat offset=48 (local.get $y))))))
  (local.set $k
    (f64x2.sub (f64x2.mul (local.get $q) (v128.load offset=80 (local.get $r)))
      (f64x2.mul
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $ux) (local.get $wx)) (f64x2.mul (local.get $uy) (local.get $wy)))
          (f64x2.mul (local.get $uz) (local.get $wz)))
        (local.get $il))))
  (local.set $dx
    (f64x2.add (f64x2.mul (local.get $k) (local.get $ux)) (f64x2.mul (local.get $il) (local.get $wx))))
  (local.set $dy
    (f64x2.add (f64x2.mul (local.get $k) (local.get $uy)) (f64x2.mul (local.get $il) (local.get $wy))))
  (local.set $dz
    (f64x2.add (f64x2.mul (local.get $k) (local.get $uz)) (f64x2.mul (local.get $il) (local.get $wz))))
  (local.set $ta (f64x2.mul (local.get $ta) (local.get $ka)))
  (local.set $ex (f64x2.mul (local.get $ta) (local.get $ux)))
  (local.set $ey (f64x2.mul (local.get $ta) (local.get $uy)))
  (local.set $ez (f64x2.mul (local.get $ta) (local.get $uz)))
  ;; 4. the pushes: the hydrogens E - D, the giver's oxygen -E, the taker's D
  (local.set $p1 (f64x2.sub (local.get $ex) (local.get $dx)))
  (local.set $x1 (f64x2.sub (local.get $ey) (local.get $dy)))
  (local.set $q (f64x2.sub (local.get $ez) (local.get $dz)))
  (v128.store offset=32 (local.get $ag)
    (f64x2.add (v128.load offset=32 (local.get $ag))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p1) (local.get $x1))))
  (f64.store offset=48 (local.get $ag)
    (f64.add (f64.load offset=48 (local.get $ag)) (f64x2.extract_lane 0 (local.get $q))))
  (v128.store offset=64 (local.get $ag)
    (f64x2.add (v128.load offset=64 (local.get $ag))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p1) (local.get $x1))))
  (f64.store offset=80 (local.get $ag)
    (f64.add (f64.load offset=80 (local.get $ag)) (f64x2.extract_lane 1 (local.get $q))))
  (v128.store offset=0 (local.get $ag)
    (f64x2.sub
      (f64x2.sub (v128.load offset=0 (local.get $ag))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ex) (local.get $ey)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ex) (local.get $ey))))
  (f64.store offset=16 (local.get $ag)
    (f64.sub
      (f64.sub (f64.load offset=16 (local.get $ag)) (f64x2.extract_lane 0 (local.get $ez)))
      (f64x2.extract_lane 1 (local.get $ez))))
  (v128.store offset=0 (local.get $at)
    (f64x2.add
      (f64x2.add (v128.load offset=0 (local.get $at))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $dx) (local.get $dy)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $dx) (local.get $dy))))
  (f64.store offset=16 (local.get $at)
    (f64.add
      (f64.add (f64.load offset=16 (local.get $at)) (f64x2.extract_lane 0 (local.get $dz)))
      (f64x2.extract_lane 1 (local.get $dz))))
  ;; 5. the axes: the taker's z, x and y, and the giver's y
  (local.set $p1 (f64x2.mul (local.get $tz) (local.get $ux)))
  (local.set $x1 (f64x2.mul (local.get $tz) (local.get $uy)))
  (local.set $q (f64x2.mul (local.get $tz) (local.get $uz)))
  (v128.store offset=64 (local.get $rt)
    (f64x2.add
      (f64x2.add (v128.load offset=64 (local.get $rt))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p1) (local.get $x1)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p1) (local.get $x1))))
  (f64.store offset=80 (local.get $rt)
    (f64.add
      (f64.add (f64.load offset=80 (local.get $rt)) (f64x2.extract_lane 0 (local.get $q)))
      (f64x2.extract_lane 1 (local.get $q))))
  (local.set $p1 (f64x2.mul (local.get $tx) (local.get $ux)))
  (local.set $x1 (f64x2.mul (local.get $tx) (local.get $uy)))
  (local.set $q (f64x2.mul (local.get $tx) (local.get $uz)))
  (v128.store offset=0 (local.get $rt)
    (f64x2.add
      (f64x2.add (v128.load offset=0 (local.get $rt))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p1) (local.get $x1)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p1) (local.get $x1))))
  (f64.store offset=16 (local.get $rt)
    (f64.add
      (f64.add (f64.load offset=16 (local.get $rt)) (f64x2.extract_lane 0 (local.get $q)))
      (f64x2.extract_lane 1 (local.get $q))))
  (local.set $p1 (f64x2.mul (local.get $ty) (local.get $ux)))
  (local.set $x1 (f64x2.mul (local.get $ty) (local.get $uy)))
  (local.set $q (f64x2.mul (local.get $ty) (local.get $uz)))
  (v128.store offset=32 (local.get $rt)
    (f64x2.add
      (f64x2.add (v128.load offset=32 (local.get $rt))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p1) (local.get $x1)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p1) (local.get $x1))))
  (f64.store offset=48 (local.get $rt)
    (f64.add
      (f64.add (f64.load offset=48 (local.get $rt)) (f64x2.extract_lane 0 (local.get $q)))
      (f64x2.extract_lane 1 (local.get $q))))
  (local.set $p1 (f64x2.mul (local.get $tg) (local.get $ux)))
  (local.set $x1 (f64x2.mul (local.get $tg) (local.get $uy)))
  (local.set $q (f64x2.mul (local.get $tg) (local.get $uz)))
  (v128.store offset=32 (local.get $rg)
    (f64x2.sub
      (f64x2.sub (v128.load offset=32 (local.get $rg))
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p1) (local.get $x1)))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p1) (local.get $x1))))
  (f64.store offset=48 (local.get $rg)
    (f64.sub
      (f64.sub (f64.load offset=48 (local.get $rg)) (f64x2.extract_lane 0 (local.get $q)))
      (f64x2.extract_lane 1 (local.get $q)))))

;; $u_apart(n, wn, ec) -> f64: EVERY PAIR'S OWN PART, AND THE SLOPES (WHOLE.md B7, the sum over pairs; referee `own`):
;; the partner's plain field is told beside the contacts, C' of the 40 comes off the energy and off the molecule's
;; slopes, and what is left pushes the contacts, the oxygens' line, the axes and the field's nine lines.
;;   n: the molecules. wn: the weight. ec: the near third's energy so far.
;; Result: ec with the own parts off. Writes UPHI5's field places, UATOM5, UTURN5, USLOPE5, and at UNB5 the two plain
;; fields @0, T of i @192 and of j @288, the coefficients of i @384 and of j @704, the lines @1024.
(func $u_apart (param $n i32) (param $wn f64) (param $ec f64) (result f64)
  (local $p i32) (local $end i32) (local $f i32) (local $b i32) (local $wv v128) (local $q0 v128) (local $q1 v128)
  (local $i i32) (local $j i32) (local $yi i32) (local $yj i32) (local $ei i32) (local $ej i32) (local $ai i32)
  (local $aj i32) (local $ri i32) (local $rj i32) (local $flags i32) (local $ux v128) (local $uy v128)
  (local $uz v128) (local $xx v128) (local $xy v128) (local $xz v128) (local $yx v128) (local $yy v128)
  (local $yz v128) (local $zx v128) (local $zy v128) (local $zz v128) (local $x v128) (local $y v128) (local $z v128)
  (local $w v128) (local $ir v128) (local $g11 v128) (local $g12 v128) (local $g23 v128) (local $g32 v128)
  (local $g33 v128) (local $g38 v128) (local $z1 v128) (local $x1 v128) (local $t v128) (local $tz v128)
  (local $tx v128) (local $ty v128) (local $wx v128) (local $wy v128) (local $wz v128) (local $k v128) (local $s v128)
  (local $dx v128) (local $dy v128) (local $dz v128) (local $b1 v128) (local $b2 v128) (local $hx0 v128)
  (local $hy0 v128) (local $hz0 v128) (local $gx0 v128) (local $gy0 v128) (local $gz0 v128) (local $hx1 v128)
  (local $hy1 v128) (local $hz1 v128) (local $gx1 v128) (local $gy1 v128) (local $gz1 v128) (local $hx2 v128)
  (local $hy2 v128) (local $hz2 v128) (local $gx2 v128) (local $gy2 v128) (local $gz2 v128) (local $hx3 v128)
  (local $hy3 v128) (local $hz3 v128) (local $gx3 v128) (local $gy3 v128) (local $gz3 v128) (local $hx4 v128)
  (local $hy4 v128) (local $hz4 v128) (local $gx4 v128) (local $gy4 v128) (local $gz4 v128)
  (local.set $p (global.get $UNEAR5))
  (local.set $end (i32.load offset=0 (i32.add (global.get $UNROW5) (i32.shl (local.get $n) (i32.const 2)))))
  (local.set $f (global.get $UPHI5))
  (local.set $b (global.get $UNB5))
  (local.set $wv (f64x2.splat (local.get $wn)))
  (local.set $q0 (v128.load64_splat offset=7880 (global.get $UPASS5)))
  (local.set $q1 (v128.load64_splat offset=7888 (global.get $UPASS5)))
  (block $done
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    ;; one pass: the pair at p
    (loop $pair
      (local.set $i (i32.load offset=0 (local.get $p)))
      (local.set $j (i32.load offset=4 (local.get $p)))
      (local.set $yi
        (i32.add (i32.add (global.get $UGATH5) (i32.const 320)) (i32.mul (i32.const 640) (local.get $i))))
      (local.set $yj
        (i32.add (i32.add (global.get $UGATH5) (i32.const 320)) (i32.mul (i32.const 640) (local.get $j))))
      (local.set $i (i32.mul (i32.const 96) (local.get $i)))
      (local.set $j (i32.mul (i32.const 96) (local.get $j)))
      (local.set $ei (i32.add (global.get $UAXIS5) (local.get $i)))
      (local.set $ej (i32.add (global.get $UAXIS5) (local.get $j)))
      (local.set $ai (i32.add (global.get $UATOM5) (local.get $i)))
      (local.set $aj (i32.add (global.get $UATOM5) (local.get $j)))
      (local.set $ri (i32.add (global.get $UTURN5) (local.get $i)))
      (local.set $rj (i32.add (global.get $UTURN5) (local.get $j)))
      ;; 1. the own part and the coefficients B = y - wn C' v, y the molecule's, 0.0 at the field's places
      (call $u_plain (local.get $p) (local.get $b))
      (call $u_tell (local.get $ei) (local.get $b) (local.get $f))
      (call $u_tell
        (local.get $ej)
        (i32.add (local.get $b) (i32.const 96))
        (i32.add (local.get $f) (i32.const 320)))
      (local.set $ec
        (f64.sub (local.get $ec)
          (f64.mul (f64.const 0.5)
            (call $u_square
              (i32.add (global.get $UPASS5) (i32.const 4096))
              (local.get $f)
              (i32.add (local.get $b) (i32.const 384))))))
      (local.set $ec
        (f64.sub (local.get $ec)
          (f64.mul (f64.const 0.5)
            (call $u_square
              (i32.add (global.get $UPASS5) (i32.const 4096))
              (i32.add (local.get $f) (i32.const 320))
              (i32.add (local.get $b) (i32.const 704))))))
      (v128.store offset=384 (local.get $b)
        (f64x2.sub (v128.load offset=0 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=384 (local.get $b)))))
      (v128.store offset=400 (local.get $b)
        (f64x2.sub (v128.load offset=16 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=400 (local.get $b)))))
      (v128.store offset=416 (local.get $b)
        (f64x2.sub (v128.load offset=32 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=416 (local.get $b)))))
      (v128.store offset=432 (local.get $b)
        (f64x2.sub (v128.load offset=48 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=432 (local.get $b)))))
      (v128.store offset=448 (local.get $b)
        (f64x2.sub (v128.load offset=64 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=448 (local.get $b)))))
      (v128.store offset=464 (local.get $b)
        (f64x2.sub (v128.load offset=80 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=464 (local.get $b)))))
      (v128.store offset=480 (local.get $b)
        (f64x2.sub (v128.load offset=96 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=480 (local.get $b)))))
      (v128.store offset=496 (local.get $b)
        (f64x2.sub (v128.load offset=112 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=496 (local.get $b)))))
      (v128.store offset=512 (local.get $b)
        (f64x2.sub (v128.load offset=128 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=512 (local.get $b)))))
      (v128.store offset=528 (local.get $b)
        (f64x2.sub (v128.load offset=144 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=528 (local.get $b)))))
      (v128.store offset=544 (local.get $b)
        (f64x2.sub (v128.load offset=160 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=544 (local.get $b)))))
      (v128.store offset=560 (local.get $b)
        (f64x2.sub (v128.load offset=176 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=560 (local.get $b)))))
      (v128.store offset=576 (local.get $b)
        (f64x2.sub (v128.load offset=192 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=576 (local.get $b)))))
      (v128.store offset=592 (local.get $b)
        (f64x2.sub (v128.load offset=208 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=592 (local.get $b)))))
      (v128.store offset=608 (local.get $b)
        (f64x2.sub (v128.load offset=224 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=608 (local.get $b)))))
      (v128.store offset=624 (local.get $b)
        (f64x2.sub (v128.load offset=240 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=624 (local.get $b)))))
      (v128.store offset=640 (local.get $b)
        (f64x2.sub (v128.load offset=256 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=640 (local.get $b)))))
      (v128.store offset=656 (local.get $b)
        (f64x2.sub (v128.load offset=272 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=656 (local.get $b)))))
      (v128.store offset=672 (local.get $b)
        (f64x2.sub (v128.load offset=288 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=672 (local.get $b)))))
      (v128.store offset=688 (local.get $b)
        (f64x2.sub (v128.load offset=304 (local.get $yi))
          (f64x2.mul (local.get $wv) (v128.load offset=688 (local.get $b)))))
      (v128.store offset=704 (local.get $b)
        (f64x2.sub (v128.load offset=0 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=704 (local.get $b)))))
      (v128.store offset=720 (local.get $b)
        (f64x2.sub (v128.load offset=16 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=720 (local.get $b)))))
      (v128.store offset=736 (local.get $b)
        (f64x2.sub (v128.load offset=32 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=736 (local.get $b)))))
      (v128.store offset=752 (local.get $b)
        (f64x2.sub (v128.load offset=48 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=752 (local.get $b)))))
      (v128.store offset=768 (local.get $b)
        (f64x2.sub (v128.load offset=64 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=768 (local.get $b)))))
      (v128.store offset=784 (local.get $b)
        (f64x2.sub (v128.load offset=80 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=784 (local.get $b)))))
      (v128.store offset=800 (local.get $b)
        (f64x2.sub (v128.load offset=96 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=800 (local.get $b)))))
      (v128.store offset=816 (local.get $b)
        (f64x2.sub (v128.load offset=112 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=816 (local.get $b)))))
      (v128.store offset=832 (local.get $b)
        (f64x2.sub (v128.load offset=128 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=832 (local.get $b)))))
      (v128.store offset=848 (local.get $b)
        (f64x2.sub (v128.load offset=144 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=848 (local.get $b)))))
      (v128.store offset=864 (local.get $b)
        (f64x2.sub (v128.load offset=160 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=864 (local.get $b)))))
      (v128.store offset=880 (local.get $b)
        (f64x2.sub (v128.load offset=176 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=880 (local.get $b)))))
      (v128.store offset=896 (local.get $b)
        (f64x2.sub (v128.load offset=192 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=896 (local.get $b)))))
      (v128.store offset=912 (local.get $b)
        (f64x2.sub (v128.load offset=208 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=912 (local.get $b)))))
      (v128.store offset=928 (local.get $b)
        (f64x2.sub (v128.load offset=224 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=928 (local.get $b)))))
      (v128.store offset=944 (local.get $b)
        (f64x2.sub (v128.load offset=240 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=944 (local.get $b)))))
      (v128.store offset=960 (local.get $b)
        (f64x2.sub (v128.load offset=256 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=960 (local.get $b)))))
      (v128.store offset=976 (local.get $b)
        (f64x2.sub (v128.load offset=272 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=976 (local.get $b)))))
      (v128.store offset=992 (local.get $b)
        (f64x2.sub (v128.load offset=288 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=992 (local.get $b)))))
      (v128.store offset=1008 (local.get $b)
        (f64x2.sub (v128.load offset=304 (local.get $yj))
          (f64x2.mul (local.get $wv) (v128.load offset=1008 (local.get $b)))))
      ;; 2. the contacts, i's and then j's
      (local.set $flags (i32.load offset=8 (local.get $p)))
      (if (i32.and (local.get $flags) (i32.const 1))
        (then
          (call $u_contact_slopes
            (i32.add (global.get $UPOS5) (local.get $i))
            (local.get $ei)
            (local.get $ej)
            (i32.add (local.get $p) (i32.const 96))
            (i32.add (local.get $b) (i32.const 384))
            (i32.add (local.get $b) (i32.const 704))
            (local.get $ai)
            (local.get $aj)
            (local.get $ri)
            (local.get $rj))))
      (if (i32.and (local.get $flags) (i32.const 2))
        (then
          (call $u_contact_slopes
            (i32.add (global.get $UPOS5) (local.get $j))
            (local.get $ej)
            (local.get $ei)
            (i32.add (local.get $p) (i32.const 192))
            (i32.add (local.get $b) (i32.const 704))
            (i32.add (local.get $b) (i32.const 384))
            (local.get $aj)
            (local.get $ai)
            (local.get $rj)
            (local.get $ri))))
      ;; 3. the oxygens' line: lane 0 is i's reading of j's oxygen, lane 1 j's of i's
      (local.set $ux
        (v128.xor (v128.load64_splat offset=32 (local.get $p)) (v128.const i64x2 0 0x8000000000000000)))
      (local.set $uy
        (v128.xor (v128.load64_splat offset=40 (local.get $p)) (v128.const i64x2 0 0x8000000000000000)))
      (local.set $uz
        (v128.xor (v128.load64_splat offset=48 (local.get $p)) (v128.const i64x2 0 0x8000000000000000)))
      (local.set $xx (v128.load64_lane offset=0 1 (local.get $ej) (v128.load64_zero offset=0 (local.get $ei))))
      (local.set $xy (v128.load64_lane offset=8 1 (local.get $ej) (v128.load64_zero offset=8 (local.get $ei))))
      (local.set $xz
        (v128.load64_lane offset=16 1 (local.get $ej) (v128.load64_zero offset=16 (local.get $ei))))
      (local.set $yx
        (v128.load64_lane offset=32 1 (local.get $ej) (v128.load64_zero offset=32 (local.get $ei))))
      (local.set $yy
        (v128.load64_lane offset=40 1 (local.get $ej) (v128.load64_zero offset=40 (local.get $ei))))
      (local.set $yz
        (v128.load64_lane offset=48 1 (local.get $ej) (v128.load64_zero offset=48 (local.get $ei))))
      (local.set $zx
        (v128.load64_lane offset=64 1 (local.get $ej) (v128.load64_zero offset=64 (local.get $ei))))
      (local.set $zy
        (v128.load64_lane offset=72 1 (local.get $ej) (v128.load64_zero offset=72 (local.get $ei))))
      (local.set $zz
        (v128.load64_lane offset=80 1 (local.get $ej) (v128.load64_zero offset=80 (local.get $ei))))
      (local.set $x
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $ux) (local.get $xx)) (f64x2.mul (local.get $uy) (local.get $xy)))
          (f64x2.mul (local.get $uz) (local.get $xz))))
      (local.set $y
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $ux) (local.get $yx)) (f64x2.mul (local.get $uy) (local.get $yy)))
          (f64x2.mul (local.get $uz) (local.get $yz))))
      (local.set $z
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $ux) (local.get $zx)) (f64x2.mul (local.get $uy) (local.get $zy)))
          (f64x2.mul (local.get $uz) (local.get $zz))))
      (local.set $w (v128.load64_splat offset=72 (local.get $p)))
      (local.set $ir (f64x2.div (v128.const f64x2 1.0 1.0) (v128.load64_splat offset=56 (local.get $p))))
      (local.set $g11
        (f64x2.mul
          (v128.load64_lane offset=792 1 (local.get $b) (v128.load64_zero offset=472 (local.get $b)))
          (local.get $z)))
      (local.set $g12
        (f64x2.mul
          (v128.load64_lane offset=800 1 (local.get $b) (v128.load64_zero offset=480 (local.get $b)))
          (local.get $x)))
      (local.set $g23
        (v128.load64_lane offset=888 1 (local.get $b) (v128.load64_zero offset=568 (local.get $b))))
      (local.set $g32
        (v128.load64_lane offset=960 1 (local.get $b) (v128.load64_zero offset=640 (local.get $b))))
      (local.set $g33
        (v128.load64_lane offset=968 1 (local.get $b) (v128.load64_zero offset=648 (local.get $b))))
      (local.set $g38
        (v128.load64_lane offset=1008 1 (local.get $b) (v128.load64_zero offset=688 (local.get $b))))
      (local.set $z1
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.load64_lane offset=784 1 (local.get $b) (v128.load64_zero offset=464 (local.get $b)))
              (local.get $g11))
            (f64x2.mul (local.get $g23) (local.get $x)))
          (f64x2.mul (local.get $g33) (local.get $y))))
      (local.set $x1
        (f64x2.add
          (f64x2.add
            (v128.load64_lane offset=880 1 (local.get $b) (v128.load64_zero offset=560 (local.get $b)))
            (local.get $g12))
          (f64x2.mul (local.get $g38) (local.get $y))))
      (local.set $t
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $z) (local.get $z1)) (f64x2.mul (local.get $x) (local.get $x1)))
          (f64x2.mul (local.get $g32) (local.get $y))))
      (local.set $tz (f64x2.mul (local.get $w) (f64x2.add (local.get $z1) (local.get $g11))))
      (local.set $tx
        (f64x2.mul (local.get $w)
          (f64x2.add (f64x2.add (local.get $x1) (local.get $g12))
            (f64x2.mul (local.get $g23) (local.get $z)))))
      (local.set $ty
        (f64x2.mul (local.get $w)
          (f64x2.add
            (f64x2.add (local.get $g32) (f64x2.mul (local.get $g33) (local.get $z)))
            (f64x2.mul (local.get $g38) (local.get $x)))))
      (local.set $wx
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $tx) (local.get $xx)) (f64x2.mul (local.get $ty) (local.get $yx)))
          (f64x2.mul (local.get $tz) (local.get $zx))))
      (local.set $wy
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $tx) (local.get $xy)) (f64x2.mul (local.get $ty) (local.get $yy)))
          (f64x2.mul (local.get $tz) (local.get $zy))))
      (local.set $wz
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $tx) (local.get $xz)) (f64x2.mul (local.get $ty) (local.get $yz)))
          (f64x2.mul (local.get $tz) (local.get $zz))))
      (local.set $k
        (f64x2.sub
          (f64x2.add
            (f64x2.mul (local.get $t) (v128.load64_splat offset=88 (local.get $p)))
            (f64x2.mul
              (v128.load64_lane offset=776 1 (local.get $b) (v128.load64_zero offset=456 (local.get $b)))
              (v128.load64_splat offset=80 (local.get $p))))
          (f64x2.mul
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $ux) (local.get $wx)) (f64x2.mul (local.get $uy) (local.get $wy)))
              (f64x2.mul (local.get $uz) (local.get $wz)))
            (local.get $ir))))
      (local.set $x
        (f64x2.add (f64x2.mul (local.get $k) (local.get $ux)) (f64x2.mul (local.get $ir) (local.get $wx))))
      (local.set $y
        (f64x2.add (f64x2.mul (local.get $k) (local.get $uy)) (f64x2.mul (local.get $ir) (local.get $wy))))
      (local.set $z
        (f64x2.add (f64x2.mul (local.get $k) (local.get $uz)) (f64x2.mul (local.get $ir) (local.get $wz))))
      (local.set $s (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)))
      (local.set $t
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))
      (v128.store offset=0 (local.get $ai)
        (f64x2.sub (f64x2.add (v128.load offset=0 (local.get $ai)) (local.get $s)) (local.get $t)))
      (f64.store offset=16 (local.get $ai)
        (f64.sub
          (f64.add (f64.load offset=16 (local.get $ai)) (f64x2.extract_lane 0 (local.get $z)))
          (f64x2.extract_lane 1 (local.get $z))))
      (v128.store offset=0 (local.get $aj)
        (f64x2.add (f64x2.sub (v128.load offset=0 (local.get $aj)) (local.get $s)) (local.get $t)))
      (f64.store offset=16 (local.get $aj)
        (f64.add
          (f64.sub (f64.load offset=16 (local.get $aj)) (f64x2.extract_lane 0 (local.get $z)))
          (f64x2.extract_lane 1 (local.get $z))))
      (local.set $x (f64x2.mul (local.get $tx) (local.get $ux)))
      (local.set $y (f64x2.mul (local.get $tx) (local.get $uy)))
      (local.set $z (f64x2.mul (local.get $tx) (local.get $uz)))
      (v128.store offset=0 (local.get $ri)
        (f64x2.add (v128.load offset=0 (local.get $ri))
          (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))))
      (f64.store offset=16 (local.get $ri)
        (f64.add (f64.load offset=16 (local.get $ri)) (f64x2.extract_lane 0 (local.get $z))))
      (v128.store offset=0 (local.get $rj)
        (f64x2.add (v128.load offset=0 (local.get $rj))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
      (f64.store offset=16 (local.get $rj)
        (f64.add (f64.load offset=16 (local.get $rj)) (f64x2.extract_lane 1 (local.get $z))))
      (local.set $x (f64x2.mul (local.get $ty) (local.get $ux)))
      (local.set $y (f64x2.mul (local.get $ty) (local.get $uy)))
      (local.set $z (f64x2.mul (local.get $ty) (local.get $uz)))
      (v128.store offset=32 (local.get $ri)
        (f64x2.add (v128.load offset=32 (local.get $ri))
          (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))))
      (f64.store offset=48 (local.get $ri)
        (f64.add (f64.load offset=48 (local.get $ri)) (f64x2.extract_lane 0 (local.get $z))))
      (v128.store offset=32 (local.get $rj)
        (f64x2.add (v128.load offset=32 (local.get $rj))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
      (f64.store offset=48 (local.get $rj)
        (f64.add (f64.load offset=48 (local.get $rj)) (f64x2.extract_lane 1 (local.get $z))))
      (local.set $x (f64x2.mul (local.get $tz) (local.get $ux)))
      (local.set $y (f64x2.mul (local.get $tz) (local.get $uy)))
      (local.set $z (f64x2.mul (local.get $tz) (local.get $uz)))
      (v128.store offset=64 (local.get $ri)
        (f64x2.add (v128.load offset=64 (local.get $ri))
          (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))))
      (f64.store offset=80 (local.get $ri)
        (f64.add (f64.load offset=80 (local.get $ri)) (f64x2.extract_lane 0 (local.get $z))))
      (v128.store offset=64 (local.get $rj)
        (f64x2.add (v128.load offset=64 (local.get $rj))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
      (f64.store offset=80 (local.get $rj)
        (f64.add (f64.load offset=80 (local.get $rj)) (f64x2.extract_lane 1 (local.get $z))))
      ;; 4. the plain fields: the axes, and T at each water's sites
      (call $u_untell
        (local.get $ei)
        (local.get $b)
        (i32.add (local.get $b) (i32.const 384))
        (v128.const f64x2 1.0 1.0)
        (local.get $ri)
        (i32.add (local.get $b) (i32.const 192)))
      (call $u_untell
        (local.get $ej)
        (i32.add (local.get $b) (i32.const 96))
        (i32.add (local.get $b) (i32.const 704))
        (v128.const f64x2 1.0 1.0)
        (local.get $rj)
        (i32.add (local.get $b) (i32.const 288)))
      ;; 5. the nine lines of sites, in $u_plain's five: x of i's T on j's charges, y of j's T on i's
      (local.set $dx (v128.load offset=1024 (local.get $b)))
      (local.set $dy (v128.load offset=1040 (local.get $b)))
      (local.set $dz (v128.load offset=1056 (local.get $b)))
      (local.set $b1 (v128.load offset=1072 (local.get $b)))
      (local.set $b2 (v128.load offset=1088 (local.get $b)))
      (local.set $x (v128.load64_splat offset=192 (local.get $b)))
      (local.set $y (v128.load64_splat offset=200 (local.get $b)))
      (local.set $z (v128.load64_splat offset=208 (local.get $b)))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $hx0
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $hy0
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $hz0
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $x
        (v128.load64_lane offset=352 1 (local.get $b) (v128.load64_zero offset=320 (local.get $b))))
      (local.set $y
        (v128.load64_lane offset=360 1 (local.get $b) (v128.load64_zero offset=328 (local.get $b))))
      (local.set $z
        (v128.load64_lane offset=368 1 (local.get $b) (v128.load64_zero offset=336 (local.get $b))))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $gx0
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $gy0
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $gz0
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $dx (v128.load offset=1104 (local.get $b)))
      (local.set $dy (v128.load offset=1120 (local.get $b)))
      (local.set $dz (v128.load offset=1136 (local.get $b)))
      (local.set $b1 (v128.load offset=1152 (local.get $b)))
      (local.set $b2 (v128.load offset=1168 (local.get $b)))
      (local.set $x (v128.load64_splat offset=224 (local.get $b)))
      (local.set $y (v128.load64_splat offset=232 (local.get $b)))
      (local.set $z (v128.load64_splat offset=240 (local.get $b)))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $hx1
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $hy1
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $hz1
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $x
        (v128.load64_lane offset=352 1 (local.get $b) (v128.load64_zero offset=320 (local.get $b))))
      (local.set $y
        (v128.load64_lane offset=360 1 (local.get $b) (v128.load64_zero offset=328 (local.get $b))))
      (local.set $z
        (v128.load64_lane offset=368 1 (local.get $b) (v128.load64_zero offset=336 (local.get $b))))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $gx1
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $gy1
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $gz1
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $dx (v128.load offset=1184 (local.get $b)))
      (local.set $dy (v128.load offset=1200 (local.get $b)))
      (local.set $dz (v128.load offset=1216 (local.get $b)))
      (local.set $b1 (v128.load offset=1232 (local.get $b)))
      (local.set $b2 (v128.load offset=1248 (local.get $b)))
      (local.set $x (v128.load64_splat offset=256 (local.get $b)))
      (local.set $y (v128.load64_splat offset=264 (local.get $b)))
      (local.set $z (v128.load64_splat offset=272 (local.get $b)))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $hx2
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $hy2
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $hz2
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $x
        (v128.load64_lane offset=352 1 (local.get $b) (v128.load64_zero offset=320 (local.get $b))))
      (local.set $y
        (v128.load64_lane offset=360 1 (local.get $b) (v128.load64_zero offset=328 (local.get $b))))
      (local.set $z
        (v128.load64_lane offset=368 1 (local.get $b) (v128.load64_zero offset=336 (local.get $b))))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $gx2
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $gy2
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $gz2
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $dx (v128.load offset=1264 (local.get $b)))
      (local.set $dy (v128.load offset=1280 (local.get $b)))
      (local.set $dz (v128.load offset=1296 (local.get $b)))
      (local.set $b1 (v128.load offset=1312 (local.get $b)))
      (local.set $b2 (v128.load offset=1328 (local.get $b)))
      (local.set $x
        (v128.load64_lane offset=256 1 (local.get $b) (v128.load64_zero offset=224 (local.get $b))))
      (local.set $y
        (v128.load64_lane offset=264 1 (local.get $b) (v128.load64_zero offset=232 (local.get $b))))
      (local.set $z
        (v128.load64_lane offset=272 1 (local.get $b) (v128.load64_zero offset=240 (local.get $b))))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $hx3
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $hy3
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $hz3
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $x (v128.load64_splat offset=288 (local.get $b)))
      (local.set $y (v128.load64_splat offset=296 (local.get $b)))
      (local.set $z (v128.load64_splat offset=304 (local.get $b)))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $gx3
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $gy3
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $gz3
        (f64x2.mul (local.get $q1)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $dx (v128.load offset=1344 (local.get $b)))
      (local.set $dy (v128.load offset=1360 (local.get $b)))
      (local.set $dz (v128.load offset=1376 (local.get $b)))
      (local.set $b1 (v128.load offset=1392 (local.get $b)))
      (local.set $b2 (v128.load offset=1408 (local.get $b)))
      (local.set $x (v128.load64_splat offset=192 (local.get $b)))
      (local.set $y (v128.load64_splat offset=200 (local.get $b)))
      (local.set $z (v128.load64_splat offset=208 (local.get $b)))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $hx4
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $hy4
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $hz4
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      (local.set $x (v128.load64_splat offset=288 (local.get $b)))
      (local.set $y (v128.load64_splat offset=296 (local.get $b)))
      (local.set $z (v128.load64_splat offset=304 (local.get $b)))
      (local.set $k
        (f64x2.mul (local.get $b2)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $x) (local.get $dx)) (f64x2.mul (local.get $y) (local.get $dy)))
            (f64x2.mul (local.get $z) (local.get $dz)))))
      (local.set $gx4
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $x)) (f64x2.mul (local.get $k) (local.get $dx)))))
      (local.set $gy4
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $y)) (f64x2.mul (local.get $k) (local.get $dy)))))
      (local.set $gz4
        (f64x2.mul (local.get $q0)
          (f64x2.sub (f64x2.mul (local.get $b1) (local.get $z)) (f64x2.mul (local.get $k) (local.get $dz)))))
      ;; 6. onto the seats, minus i's in lane 0 and j's in lane 1, and onto the hydrogens of i and of j, a word at a
      ;; time
      (local.set $i (i32.add (global.get $USLOPE5) (local.get $i)))
      (local.set $j (i32.add (global.get $USLOPE5) (local.get $j)))
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.xor
                (v128.load64_lane offset=0 1 (local.get $j) (v128.load64_zero offset=0 (local.get $i)))
                (v128.const i64x2 0x8000000000000000 0))
              (local.get $hx4))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hx0) (local.get $hx3)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hx0) (local.get $hx3))))
      (local.set $s
        (v128.xor
          (f64x2.sub
            (f64x2.sub (f64x2.sub (local.get $s) (local.get $gx4))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gx0) (local.get $gx3)))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gx0) (local.get $gx3)))
          (v128.const i64x2 0x8000000000000000 0)))
      (v128.store64_lane offset=0 0 (local.get $i) (local.get $s))
      (v128.store64_lane offset=0 1 (local.get $j) (local.get $s))
      (local.set $s
        (f64x2.sub
          (f64x2.sub
            (f64x2.sub
              (v128.load64_lane offset=64 1 (local.get $i) (v128.load64_zero offset=32 (local.get $i)))
              (local.get $hx3))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hx1) (local.get $hx2)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hx1) (local.get $hx2))))
      (local.set $s
        (f64x2.add
          (f64x2.add (f64x2.add (local.get $s) (local.get $gx3))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gx1) (local.get $gx2)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gx1) (local.get $gx2))))
      (v128.store64_lane offset=32 0 (local.get $i) (local.get $s))
      (v128.store64_lane offset=64 1 (local.get $i) (local.get $s))
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.load64_lane offset=64 1 (local.get $j) (v128.load64_zero offset=32 (local.get $j)))
              (local.get $hx0))
            (local.get $hx1))
          (local.get $hx2)))
      (local.set $s
        (f64x2.sub (f64x2.sub (f64x2.sub (local.get $s) (local.get $gx0)) (local.get $gx1)) (local.get $gx2)))
      (v128.store64_lane offset=32 0 (local.get $j) (local.get $s))
      (v128.store64_lane offset=64 1 (local.get $j) (local.get $s))
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.xor
                (v128.load64_lane offset=8 1 (local.get $j) (v128.load64_zero offset=8 (local.get $i)))
                (v128.const i64x2 0x8000000000000000 0))
              (local.get $hy4))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hy0) (local.get $hy3)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hy0) (local.get $hy3))))
      (local.set $s
        (v128.xor
          (f64x2.sub
            (f64x2.sub (f64x2.sub (local.get $s) (local.get $gy4))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gy0) (local.get $gy3)))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gy0) (local.get $gy3)))
          (v128.const i64x2 0x8000000000000000 0)))
      (v128.store64_lane offset=8 0 (local.get $i) (local.get $s))
      (v128.store64_lane offset=8 1 (local.get $j) (local.get $s))
      (local.set $s
        (f64x2.sub
          (f64x2.sub
            (f64x2.sub
              (v128.load64_lane offset=72 1 (local.get $i) (v128.load64_zero offset=40 (local.get $i)))
              (local.get $hy3))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hy1) (local.get $hy2)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hy1) (local.get $hy2))))
      (local.set $s
        (f64x2.add
          (f64x2.add (f64x2.add (local.get $s) (local.get $gy3))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gy1) (local.get $gy2)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gy1) (local.get $gy2))))
      (v128.store64_lane offset=40 0 (local.get $i) (local.get $s))
      (v128.store64_lane offset=72 1 (local.get $i) (local.get $s))
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.load64_lane offset=72 1 (local.get $j) (v128.load64_zero offset=40 (local.get $j)))
              (local.get $hy0))
            (local.get $hy1))
          (local.get $hy2)))
      (local.set $s
        (f64x2.sub (f64x2.sub (f64x2.sub (local.get $s) (local.get $gy0)) (local.get $gy1)) (local.get $gy2)))
      (v128.store64_lane offset=40 0 (local.get $j) (local.get $s))
      (v128.store64_lane offset=72 1 (local.get $j) (local.get $s))
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.xor
                (v128.load64_lane offset=16 1 (local.get $j) (v128.load64_zero offset=16 (local.get $i)))
                (v128.const i64x2 0x8000000000000000 0))
              (local.get $hz4))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hz0) (local.get $hz3)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hz0) (local.get $hz3))))
      (local.set $s
        (v128.xor
          (f64x2.sub
            (f64x2.sub (f64x2.sub (local.get $s) (local.get $gz4))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gz0) (local.get $gz3)))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gz0) (local.get $gz3)))
          (v128.const i64x2 0x8000000000000000 0)))
      (v128.store64_lane offset=16 0 (local.get $i) (local.get $s))
      (v128.store64_lane offset=16 1 (local.get $j) (local.get $s))
      (local.set $s
        (f64x2.sub
          (f64x2.sub
            (f64x2.sub
              (v128.load64_lane offset=80 1 (local.get $i) (v128.load64_zero offset=48 (local.get $i)))
              (local.get $hz3))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hz1) (local.get $hz2)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hz1) (local.get $hz2))))
      (local.set $s
        (f64x2.add
          (f64x2.add (f64x2.add (local.get $s) (local.get $gz3))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gz1) (local.get $gz2)))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $gz1) (local.get $gz2))))
      (v128.store64_lane offset=48 0 (local.get $i) (local.get $s))
      (v128.store64_lane offset=80 1 (local.get $i) (local.get $s))
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (v128.load64_lane offset=80 1 (local.get $j) (v128.load64_zero offset=48 (local.get $j)))
              (local.get $hz0))
            (local.get $hz1))
          (local.get $hz2)))
      (local.set $s
        (f64x2.sub (f64x2.sub (f64x2.sub (local.get $s) (local.get $gz0)) (local.get $gz1)) (local.get $gz2)))
      (v128.store64_lane offset=48 0 (local.get $j) (local.get $s))
      (v128.store64_lane offset=80 1 (local.get $j) (local.get $s))
      (local.set $f (i32.add (local.get $f) (i32.const 640)))
      (local.set $p (i32.add (local.get $p) (i32.const 288)))
      (br_if $pair (i32.lt_u (local.get $p) (local.get $end)))))
  (local.get $ec))

;; $u_answer(n, wn, wf): THE WHOLE LIQUID ANSWERS (WHOLE.md B7; referee `answer`). Set 0 is the whole field with the
;; weight wf where wf is not 0.0, else the near one with wn; set 1, where wf is not 0.0 and wn is another number, is
;; the near one with wn - wf.
;;   n: the molecules. wn, wf: the weights of the near field and of the whole. The sites, the fields and the lists
;;   stand, and the waves where wf is not 0.0.
;; No result. Writes UDIP5, UBENT5, UGATH5, UPHI5; UPW5 and UPN5; onto USLOPE5, UTURN5 and UATOM5; where wf is not 0.0
;; the near third's energy and the bending's of WU5 @160 and @168, hartree.
;; Must not break: under bit 8,192 the second round's field is 0.0: the first round's m1 stands as m2, order 1 holds
;; zeros, and the waves of order 1 are made of them.
(func $u_answer (param $n i32) (param $wn f64) (param $wf f64)
  (local $ec f64) (local $eb f64) (local $u i32) (local $off i32) (local $whole i32) (local $thirds i32)
  (local $sets i32) (local $w f64) (local $m i32) (local $g i32) (local $near i32) (local $f i32) (local $k i32)
  (local $seven i32)
  (local.set $ec (f64.const 0.0))
  (local.set $eb (f64.const 0.0))
  (local.set $u (global.get $WU5))
  (local.set $off (i32.load offset=16 (local.get $u)))
  (local.set $whole (f64.ne (local.get $wf) (f64.const 0.0)))
  ;; the 40 numbers' third is law 6's alone: under law 7 the pass makes the bending here, and the near third after it
  (local.set $seven (i32.eq (i32.load offset=0 (global.get $LW5)) (i32.const 7)))  ;; llaw
  (local.set $thirds
    (i32.and (i32.eq (i32.and (local.get $off) (i32.const 256)) (i32.const 0)) (i32.eqz (local.get $seven))))
  (local.set $sets
    (i32.add (i32.const 1) (i32.and (local.get $whole) (f64.ne (local.get $wn) (local.get $wf)))))
  (local.set $w (select (local.get $wf) (local.get $wn) (local.get $whole)))
  (if (local.get $thirds)
    (then
      (call $u_contacts (local.get $n)))
    (else
      (call $u_near_laws)))
  (local.set $m (global.get $UDIP5))
  (local.set $g (global.get $UBENT5))
  (if (i32.load offset=0 (global.get $BT5)) (then (call $b_count (local.get $n))))
  ;; one pass: a set
  (loop $set
    (local.set $near (i32.or (i32.ne (local.get $k) (i32.const 0)) (i32.eqz (local.get $whole))))
    (local.set $f (select (global.get $UFN5) (global.get $UFW5) (local.get $near)))
    (if (i32.load offset=256 (global.get $WU5)) (then (local.set $eb (call $r_set (local.get $n) (local.get $f)
      (local.get $near) (local.get $w) (select (global.get $UPN5) (global.get $UPW5) (local.get $near))
      (i32.eq (local.get $k) (i32.const 0))
      (i32.and (i32.eqz (local.get $near)) (i32.ne (i32.load offset=20 (local.get $u)) (i32.const 0)))
      (i32.add (global.get $RR5) (i32.mul (local.get $k) (i32.const 0x800000))) (local.get $eb)))) (else
    (call $u_bend (local.get $n) (local.get $f) (i32.const 96) (local.get $m))
    (call $u_tensor
      (local.get $n)
      (local.get $near)
      (local.get $m)
      (local.get $g)
      (i32.const 0)
      (local.get $w))
    (if (i32.eqz (local.get $near))
      (then
        (call $u_dipoles (local.get $n) (i32.const 0))))
    (if (i32.and (local.get $off) (i32.const 8192))
      (then
        (call $u_bend (local.get $n) (local.get $g) (i32.const 32) (i32.add (local.get $m) (i32.const 92160)))
        (call $u_zero (i32.add (local.get $m) (i32.const 46080)) (i32.mul (i32.const 32) (local.get $n))))
      (else
        (call $u_bend (local.get $n) (local.get $g) (i32.const 32) (i32.add (local.get $m) (i32.const 46080)))))
    ;; the second round's field, and the pushes of the seats on each other
    (call $u_tensor
      (local.get $n)
      (local.get $near)
      (i32.add (local.get $m) (i32.const 46080))
      (i32.add (local.get $g) (i32.const 46080))
      (local.get $m)
      (local.get $w))
    (if (i32.eqz (local.get $near))
      (then
        (call $u_dipoles (local.get $n) (i32.const 1))))
    (if (i32.eqz (i32.and (local.get $off) (i32.const 8192)))
      (then
        (call $u_bend
          (local.get $n)
          (i32.add (local.get $g) (i32.const 46080))
          (i32.const 32)
          (i32.add (local.get $m) (i32.const 92160)))))
    (call $u_waters
      (local.get $n)
      (local.get $f)
      (local.get $m)
      (local.get $g)
      (select (global.get $UPN5) (global.get $UPW5) (local.get $near))
      (local.get $w)
      (i32.eq (local.get $k) (i32.const 0))
      (i32.and (i32.eqz (local.get $near)) (i32.ne (i32.load offset=20 (local.get $u)) (i32.const 0)))
      (local.get $thirds)
      (local.get $ec)
      (local.get $eb))
    (local.set $eb)
    (local.set $ec)
    ))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (local.set $m (i32.add (local.get $m) (i32.const 138240)))
    (local.set $g (i32.add (local.get $g) (i32.const 92160)))
    (local.set $w (f64.sub (local.get $wn) (local.get $wf)))
    (br_if $set (i32.lt_u (local.get $k) (local.get $sets))))
  (if (local.get $thirds)
    (then
      (local.set $ec (call $u_apart (local.get $n) (local.get $wn) (local.get $ec)))))
  ;; THE FINE THIRD (briefs/FINE.md B5): 68 numbers a partner, less every pair's own square (9i_fine5.wat)
  (if (local.get $seven)
    (then
      (if (i32.and (local.get $off) (i32.const 256))
        (then
          (i64.store offset=20 align=4 (global.get $SW5) (i64.const 0)))  ;; no pair gathered, none with a contact
        (else
          (local.set $ec (call $s_answer (local.get $n) (local.get $wn) (local.get $wf)))))))
  (if (i32.and (local.get $seven) (local.get $whole))
    (then
      (f64.store offset=32 (global.get $SW5) (local.get $ec))))  ;; the near third's
  (if (local.get $whole)
    (then
      (f64.store offset=160 (local.get $u) (local.get $ec))
      (f64.store offset=168 (local.get $u) (local.get $eb)))))

;; ---------------------------------------------------------------------------------------------
;; the far pull's third (WHOLE.md B8; FarThird.lean; referee, part 9)

;; $u_table(): THE TABLE OF f(r) TIMES THE SWITCH OVER r CUBED, IN THE SQUARED LENGTH (referee `far_table`): 4,099
;; rows of the value and of its slope times the step, 196 / 4,096 square bohr a step. Under 3 square bohr a row holds
;; the value at 3 and the slope 0.0. u_law calls it once.
;; No result. Reads WU5's damping b @64: 0.0 is no damping. Writes UFAR5.
;; Must not break: with v = b r, f = 1 - e^-v (1 + v (1 + (v / 2) (1 + (v / 3) (1 + (v / 4) (1 + (v / 5) (1 + v /
;; 6)))))), from the inside out.
(func $u_table
  (local $b f64) (local $p i32) (local $at f64) (local $u f64) (local $r f64) (local $r3 f64) (local $f f64)
  (local $df f64) (local $y f64) (local $d f64) (local $s f64) (local $t f64) (local $e f64) (local $w f64)
  (local $dw f64) (local $k i32)
  (local.set $b (f64.load offset=64 (global.get $WU5)))
  (local.set $p (global.get $UFAR5))
  ;; one pass: row k
  (loop $row
    (local.set $at (f64.mul (f64.convert_i32_u (local.get $k)) (f64.const 0.0478515625)))
    (local.set $u (f64.max (local.get $at) (f64.const 3.0)))
    (local.set $r (f64.sqrt (local.get $u)))
    (local.set $r3 (f64.mul (local.get $u) (local.get $r)))
    (local.set $f (f64.const 1.0))
    (local.set $df (f64.const 0.0))
    (if (f64.ne (local.get $b) (f64.const 0.0))
      (then
        (local.set $y (f64.mul (local.get $b) (local.get $r)))
        (local.set $d (f64x2.extract_lane 0 (call $u_exp2 (f64x2.splat (f64.neg (local.get $y))))))
        (local.set $s
          (f64.add (f64.const 1.0)
            (f64.mul (f64.div (local.get $y) (f64.const 2.0))
              (f64.add (f64.const 1.0)
                (f64.mul (f64.div (local.get $y) (f64.const 3.0))
                  (f64.add (f64.const 1.0)
                    (f64.mul (f64.div (local.get $y) (f64.const 4.0))
                      (f64.add (f64.const 1.0)
                        (f64.mul (f64.div (local.get $y) (f64.const 5.0))
                          (f64.add (f64.const 1.0) (f64.div (local.get $y) (f64.const 6.0))))))))))))
        (local.set $f
          (f64.sub (f64.const 1.0)
            (f64.mul (local.get $d) (f64.add (f64.const 1.0) (f64.mul (local.get $y) (local.get $s))))))
        (local.set $df
          (f64.mul (f64.mul (local.get $b) (local.get $d))
            (f64.div
              (f64.mul (f64.mul (f64.mul (local.get $y) (local.get $y)) (local.get $y))
                (f64.mul (f64.mul (local.get $y) (local.get $y)) (local.get $y)))
              (f64.const 720.0))))))
    (local.set $t
      (f64.min
        (f64.max
          (f64.div (f64.sub (local.get $r) (f64.const 0x1.8333333333333p+3)) (f64.const 0x1.e666666666666p+0))
          (f64.const 0.0))
        (f64.const 1.0)))
    (local.set $e (f64.mul (local.get $t) (local.get $t)))
    (local.set $w
      (f64.sub (f64.const 1.0)
        (f64.mul (f64.mul (local.get $e) (local.get $t))
          (f64.add (f64.sub (f64.const 10.0) (f64.mul (f64.const 15.0) (local.get $t)))
            (f64.mul (f64.const 6.0) (local.get $e))))))
    (local.set $dw
      (f64.div
        (f64.mul (f64.mul (f64.const -30.0) (local.get $e))
          (f64.mul (f64.sub (f64.const 1.0) (local.get $t)) (f64.sub (f64.const 1.0) (local.get $t))))
        (f64.const 0x1.e666666666666p+0)))
    (f64.store offset=0 (local.get $p) (f64.div (f64.mul (local.get $f) (local.get $w)) (local.get $r3)))
    (f64.store offset=8 (local.get $p)
      (select
        (f64.const 0.0)
        (f64.mul
          (f64.div
            (f64.div
              (f64.sub
                (f64.add (f64.mul (local.get $df) (local.get $w)) (f64.mul (local.get $f) (local.get $dw)))
                (f64.div (f64.mul (f64.mul (f64.const 3.0) (local.get $f)) (local.get $w)) (local.get $r)))
              (local.get $r3))
            (f64.mul (f64.const 2.0) (local.get $r)))
          (f64.const 0.0478515625))
        (f64.lt (local.get $at) (f64.const 3.0))))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $row (i32.lt_u (local.get $k) (i32.const 4099)))))

;; $u_far(n, wf) -> f64: THE FAR PULL'S THIRD (WHOLE.md B8; referee `thirds`): over the threes of seats whose three
;; sides are under 14 bohr, C9 (1 + 3 cos cos cos) times the table at each side.
;;   n: the molecules. wf: the weight of the pushes.
;; Result: the energy, hartree, unweighted. Reads UPAIR5 and UPROW5, WU5's C9. Writes the seats of USLOPE5, and as its
;; work UNB5, a partner's 64 bytes (its line from i, the line's square, the table's value and slope there, one over
;; the square, its row of USLOPE5), and UPACK5, the push on it.
;; Must not break: the partners b past a go two by two; an odd last one stands beside a partner at 1e9 bohr on each
;; axis whose value, slope and inverse are 0.0. A partner at 14 bohr of a or more adds zeros to its lane, so it is
;; passed over and the lane's next one takes its turn, which moves no bit. The two lanes' lists stand in UPACK5 @47104
;; and @51200.
(func $u_far (param $n i32) (param $wf f64) (result f64)
  (local $all f64) (local $c9 f64) (local $c9v v128) (local $ih v128) (local $row i32) (local $rows i32)
  (local $seat i32) (local $p i32) (local $end i32) (local $q i32) (local $f i32) (local $r2 f64) (local $e v128)
  (local $x v128) (local $n4 v128) (local $t v128) (local $i i32) (local $j i32) (local $u v128) (local $v v128)
  (local $g v128) (local $k v128) (local $w v128) (local $o v128) (local $uv v128) (local $vw v128) (local $gb v128)
  (local $db v128) (local $ix v128) (local $iy v128) (local $iz v128) (local $ei v128) (local $a i32) (local $fa i32)
  (local $ax v128) (local $ay v128) (local $az v128) (local $aa v128) (local $ga v128) (local $ia v128)
  (local $c9d v128) (local $c9g v128) (local $jx v128) (local $jy v128) (local $jz v128) (local $b i32)
  (local $s0 i32) (local $s1 i32) (local $y v128) (local $z v128) (local $bx v128) (local $by v128) (local $bz v128)
  (local $m i32) (local $t0 i32) (local $t1 i32) (local $b0 i32) (local $b1 i32) (local $sx v128) (local $sy v128)
  (local $sz v128) (local $bb v128) (local $gc v128) (local $dc v128) (local $ib v128) (local $ie v128)
  (local $uw v128) (local $k3 v128) (local $ac v128)
  (local.set $all (f64.const 0.0))
  (local.set $c9 (f64.load offset=72 (global.get $WU5)))
  (if (f64.eq (local.get $c9) (f64.const 0.0))
    (then
      (return (f64.const 0.0))))
  (local.set $c9v (f64x2.splat (local.get $c9)))
  (local.set $ih (f64x2.splat (f64.div (f64.const 4096.0) (f64.const 196.0))))
  (local.set $row (global.get $UPROW5))
  (local.set $rows (i32.add (local.get $row) (i32.shl (local.get $n) (i32.const 2))))
  (local.set $seat (global.get $USLOPE5))
  (local.set $p (global.get $UPAIR5))
  (block $done
    (br_if $done (i32.ge_u (local.get $row) (local.get $rows)))
    ;; one pass: the molecule i whose first pair is at p
    (loop $mol
      (local.set $end (i32.load offset=4 (local.get $row)))
      (local.set $q (global.get $UNB5))
      (local.set $f (global.get $UPACK5))
      ;; 1. its partners under 14 bohr
      (block $listed
        (br_if $listed (i32.ge_u (local.get $p) (local.get $end)))
        (loop $leg
          (local.set $r2 (f64.load offset=8 (local.get $p)))
          (if (f64.lt (local.get $r2) (f64.const 196.0))
            (then
              (local.set $e (f64x2.splat (local.get $r2)))
              ;; the table's two rows beside e, and the cubic between them: the value gb and the slope db
              (local.set $x
                (f64x2.mul (f64x2.pmin (v128.const f64x2 196.0 196.0) (local.get $e)) (local.get $ih)))
              (local.set $n4 (i32x4.trunc_sat_f64x2_s_zero (local.get $x)))
              (local.set $t (f64x2.sub (local.get $x) (f64x2.convert_low_i32x4_s (local.get $n4))))
              (local.set $i
                (i32.add (global.get $UFAR5) (i32.shl (i32x4.extract_lane 0 (local.get $n4)) (i32.const 4))))
              (local.set $j
                (i32.add (global.get $UFAR5) (i32.shl (i32x4.extract_lane 1 (local.get $n4)) (i32.const 4))))
              (local.set $u (v128.load offset=0 (local.get $i)))
              (local.set $v (v128.load offset=0 (local.get $j)))
              (local.set $g
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)))
              (local.set $k
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)))
              (local.set $u (v128.load offset=16 (local.get $i)))
              (local.set $v (v128.load offset=16 (local.get $j)))
              (local.set $w
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)))
              (local.set $o
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)))
              (local.set $uv
                (f64x2.sub
                  (f64x2.sub
                    (f64x2.mul (v128.const f64x2 3.0 3.0) (f64x2.sub (local.get $w) (local.get $g)))
                    (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $k)))
                  (local.get $o)))
              (local.set $vw
                (f64x2.add
                  (f64x2.add
                    (f64x2.mul (v128.const f64x2 2.0 2.0) (f64x2.sub (local.get $g) (local.get $w)))
                    (local.get $k))
                  (local.get $o)))
              (local.set $gb
                (f64x2.add (local.get $g)
                  (f64x2.mul (local.get $t)
                    (f64x2.add (local.get $k)
                      (f64x2.mul (local.get $t)
                        (f64x2.add (local.get $uv) (f64x2.mul (local.get $t) (local.get $vw))))))))
              (local.set $db
                (f64x2.mul
                  (f64x2.add (local.get $k)
                    (f64x2.mul (local.get $t)
                      (f64x2.add (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $uv))
                        (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $t)) (local.get $vw)))))
                  (local.get $ih)))
              (v128.store offset=0 (local.get $q) (f64x2.neg (v128.load offset=16 (local.get $p))))
              (f64.store offset=16 (local.get $q) (f64.neg (f64.load offset=32 (local.get $p))))
              (f64.store offset=24 (local.get $q) (local.get $r2))
              (v128.store offset=32 (local.get $q)
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $gb) (local.get $db)))
              (f64.store offset=48 (local.get $q) (f64.div (f64.const 1.0) (local.get $r2)))
              (i32.store offset=56 (local.get $q)
                (i32.add (global.get $USLOPE5) (i32.mul (i32.const 96) (i32.load offset=4 (local.get $p)))))
              (v128.store offset=0 (local.get $f) (v128.const f64x2 0.0 0.0))
              (v128.store offset=16 (local.get $f) (v128.const f64x2 0.0 0.0))
              (local.set $q (i32.add (local.get $q) (i32.const 64)))
              (local.set $f (i32.add (local.get $f) (i32.const 32)))))
          (local.set $p (i32.add (local.get $p) (i32.const 96)))
          (br_if $leg (i32.lt_u (local.get $p) (local.get $end)))))
      ;; the partner past the last
      (v128.store offset=0 (local.get $q) (v128.const f64x2 1000000000.0 1000000000.0))
      (v128.store offset=16 (local.get $q) (v128.const f64x2 3000000000000000000.0 3000000000000000000.0))
      (f64.store offset=16 (local.get $q) (f64.const 1000000000.0))
      (v128.store offset=32 (local.get $q) (v128.const f64x2 0.0 0.0))
      (f64.store offset=48 (local.get $q) (f64.const 0.0))
      (v128.store offset=0 (local.get $f) (v128.const f64x2 0.0 0.0))
      (v128.store offset=16 (local.get $f) (v128.const f64x2 0.0 0.0))
      (local.set $ix (v128.const f64x2 0.0 0.0))
      (local.set $iy (v128.const f64x2 0.0 0.0))
      (local.set $iz (v128.const f64x2 0.0 0.0))
      (local.set $ei (v128.const f64x2 0.0 0.0))
      (local.set $a (global.get $UNB5))
      (local.set $fa (global.get $UPACK5))
      ;; 2. one pass: the partner a, with every later partner b
      (block $summed
        (br_if $summed (i32.ge_u (i32.add (local.get $a) (i32.const 64)) (local.get $q)))
        (loop $a
          (local.set $ax (v128.load64_splat offset=0 (local.get $a)))
          (local.set $ay (v128.load64_splat offset=8 (local.get $a)))
          (local.set $az (v128.load64_splat offset=16 (local.get $a)))
          (local.set $aa (v128.load64_splat offset=24 (local.get $a)))
          (local.set $ga (v128.load64_splat offset=32 (local.get $a)))
          (local.set $ia (v128.load64_splat offset=48 (local.get $a)))
          (local.set $c9d (f64x2.mul (local.get $c9v) (v128.load64_splat offset=40 (local.get $a))))
          (local.set $c9g (f64x2.mul (local.get $c9v) (local.get $ga)))
          (local.set $jx (v128.const f64x2 0.0 0.0))
          (local.set $jy (v128.const f64x2 0.0 0.0))
          (local.set $jz (v128.const f64x2 0.0 0.0))
          ;; the later partners under 14 bohr of a: those of lane 0 and those of lane 1, each in their order
          (local.set $b (i32.add (local.get $a) (i32.const 64)))
          (local.set $s0 (i32.add (global.get $UPACK5) (i32.const 47104)))
          (local.set $s1 (i32.add (global.get $UPACK5) (i32.const 51200)))
          (loop $near
            (local.set $y (v128.load offset=0 (local.get $b)))
            (local.set $z (v128.load offset=64 (local.get $b)))
            (local.set $bx
              (f64x2.sub
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $y) (local.get $z))
                (local.get $ax)))
            (local.set $by
              (f64x2.sub
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $y) (local.get $z))
                (local.get $ay)))
            (local.set $bz
              (f64x2.sub
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.load offset=16 (local.get $b))
                  (v128.load offset=80 (local.get $b)))
                (local.get $az)))
            (local.set $m
              (i64x2.bitmask
                (f64x2.lt
                  (f64x2.add
                    (f64x2.add (f64x2.mul (local.get $bx) (local.get $bx))
                      (f64x2.mul (local.get $by) (local.get $by)))
                    (f64x2.mul (local.get $bz) (local.get $bz)))
                  (v128.const f64x2 196.0 196.0))))
            (i32.store offset=0 (local.get $s0) (local.get $b))
            (i32.store offset=0 (local.get $s1) (i32.add (local.get $b) (i32.const 64)))
            (local.set $s0
              (i32.add (local.get $s0) (i32.shl (i32.and (local.get $m) (i32.const 1)) (i32.const 2))))
            (local.set $s1
              (i32.add (local.get $s1) (i32.shl (i32.and (local.get $m) (i32.const 2)) (i32.const 1))))
            (local.set $b (i32.add (local.get $b) (i32.const 128)))
            (br_if $near (i32.lt_u (local.get $b) (local.get $q))))
          (local.set $t0 (i32.add (global.get $UPACK5) (i32.const 47104)))
          (local.set $t1 (i32.add (global.get $UPACK5) (i32.const 51200)))
          ;; one pass: a partner a lane; past the end of a lane's list the partner that is none
          (block $paired
            (br_if $paired
              (i32.and (i32.ge_u (local.get $t0) (local.get $s0)) (i32.ge_u (local.get $t1) (local.get $s1))))
            (loop $b
              (local.set $b0
                (select
                  (i32.load offset=0 (local.get $t0))
                  (local.get $q)
                  (i32.lt_u (local.get $t0) (local.get $s0))))
              (local.set $b1
                (select
                  (i32.load offset=0 (local.get $t1))
                  (local.get $q)
                  (i32.lt_u (local.get $t1) (local.get $s1))))
              (local.set $y (v128.load offset=0 (local.get $b0)))
              (local.set $z (v128.load offset=0 (local.get $b1)))
              (local.set $bx
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $y) (local.get $z)))
              (local.set $by
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $y) (local.get $z)))
              (local.set $y (v128.load offset=16 (local.get $b0)))
              (local.set $z (v128.load offset=16 (local.get $b1)))
              (local.set $bz
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $y) (local.get $z)))
              (local.set $sx (f64x2.sub (local.get $bx) (local.get $ax)))
              (local.set $sy (f64x2.sub (local.get $by) (local.get $ay)))
              (local.set $sz (f64x2.sub (local.get $bz) (local.get $az)))
              (local.set $e
                (f64x2.add
                  (f64x2.add (f64x2.mul (local.get $sx) (local.get $sx))
                    (f64x2.mul (local.get $sy) (local.get $sy)))
                  (f64x2.mul (local.get $sz) (local.get $sz))))
              (local.set $bb
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $y) (local.get $z)))
              ;; the table's two rows beside e, and the cubic between them: the value gb and the slope db
              (local.set $x
                (f64x2.mul (f64x2.pmin (v128.const f64x2 196.0 196.0) (local.get $e)) (local.get $ih)))
              (local.set $n4 (i32x4.trunc_sat_f64x2_s_zero (local.get $x)))
              (local.set $t (f64x2.sub (local.get $x) (f64x2.convert_low_i32x4_s (local.get $n4))))
              (local.set $i
                (i32.add (global.get $UFAR5) (i32.shl (i32x4.extract_lane 0 (local.get $n4)) (i32.const 4))))
              (local.set $j
                (i32.add (global.get $UFAR5) (i32.shl (i32x4.extract_lane 1 (local.get $n4)) (i32.const 4))))
              (local.set $u (v128.load offset=0 (local.get $i)))
              (local.set $v (v128.load offset=0 (local.get $j)))
              (local.set $g
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)))
              (local.set $k
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)))
              (local.set $u (v128.load offset=16 (local.get $i)))
              (local.set $v (v128.load offset=16 (local.get $j)))
              (local.set $w
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)))
              (local.set $o
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)))
              (local.set $uv
                (f64x2.sub
                  (f64x2.sub
                    (f64x2.mul (v128.const f64x2 3.0 3.0) (f64x2.sub (local.get $w) (local.get $g)))
                    (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $k)))
                  (local.get $o)))
              (local.set $vw
                (f64x2.add
                  (f64x2.add
                    (f64x2.mul (v128.const f64x2 2.0 2.0) (f64x2.sub (local.get $g) (local.get $w)))
                    (local.get $k))
                  (local.get $o)))
              (local.set $gb
                (f64x2.add (local.get $g)
                  (f64x2.mul (local.get $t)
                    (f64x2.add (local.get $k)
                      (f64x2.mul (local.get $t)
                        (f64x2.add (local.get $uv) (f64x2.mul (local.get $t) (local.get $vw))))))))
              (local.set $db
                (f64x2.mul
                  (f64x2.add (local.get $k)
                    (f64x2.mul (local.get $t)
                      (f64x2.add (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $uv))
                        (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $t)) (local.get $vw)))))
                  (local.get $ih)))
              (local.set $y (v128.load offset=32 (local.get $b0)))
              (local.set $z (v128.load offset=32 (local.get $b1)))
              (local.set $gc
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $y) (local.get $z)))
              (local.set $dc
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $y) (local.get $z)))
              (local.set $ib
                (v128.load64_lane offset=48 1 (local.get $b1) (v128.load64_zero offset=48 (local.get $b0))))
              (local.set $ie (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $e)))
              ;; the three sums of two squares less the third, their products, and T = 1 + 3 cos cos cos
              (local.set $u (f64x2.sub (f64x2.add (local.get $aa) (local.get $bb)) (local.get $e)))
              (local.set $v (f64x2.sub (f64x2.add (local.get $aa) (local.get $e)) (local.get $bb)))
              (local.set $w (f64x2.sub (f64x2.add (local.get $e) (local.get $bb)) (local.get $aa)))
              (local.set $vw (f64x2.mul (local.get $v) (local.get $w)))
              (local.set $uw (f64x2.mul (local.get $u) (local.get $w)))
              (local.set $uv (f64x2.mul (local.get $u) (local.get $v)))
              (local.set $o (f64x2.mul (local.get $uv) (local.get $w)))
              (local.set $k3
                (f64x2.mul (v128.const f64x2 0.375 0.375)
                  (f64x2.mul (f64x2.mul (local.get $ia) (local.get $ie)) (local.get $ib))))
              (local.set $t (f64x2.add (v128.const f64x2 1.0 1.0) (f64x2.mul (local.get $k3) (local.get $o))))
              (local.set $ac (f64x2.mul (local.get $c9v) (f64x2.mul (local.get $ga) (local.get $gc))))
              (local.set $g (f64x2.mul (local.get $ac) (local.get $gb)))
              (local.set $k (f64x2.mul (local.get $g) (local.get $k3)))
              (local.set $ei (f64x2.add (local.get $ei) (f64x2.mul (local.get $g) (local.get $t))))
              (local.set $x
                (f64x2.mul (v128.const f64x2 2.0 2.0)
                  (f64x2.add
                    (f64x2.mul
                      (f64x2.mul (f64x2.mul (local.get $c9d) (local.get $gc)) (local.get $gb))
                      (local.get $t))
                    (f64x2.mul (local.get $k)
                      (f64x2.sub
                        (f64x2.sub (f64x2.add (local.get $vw) (local.get $uw)) (local.get $uv))
                        (f64x2.mul (local.get $o) (local.get $ia)))))))
              (local.set $y
                (f64x2.mul (v128.const f64x2 2.0 2.0)
                  (f64x2.add
                    (f64x2.mul (f64x2.mul (local.get $ac) (local.get $db)) (local.get $t))
                    (f64x2.mul (local.get $k)
                      (f64x2.sub
                        (f64x2.add (f64x2.sub (local.get $uw) (local.get $vw)) (local.get $uv))
                        (f64x2.mul (local.get $o) (local.get $ie)))))))
              (local.set $z
                (f64x2.mul (v128.const f64x2 2.0 2.0)
                  (f64x2.add
                    (f64x2.mul
                      (f64x2.mul (f64x2.mul (local.get $c9g) (local.get $dc)) (local.get $gb))
                      (local.get $t))
                    (f64x2.mul (local.get $k)
                      (f64x2.sub
                        (f64x2.add (f64x2.sub (local.get $vw) (local.get $uw)) (local.get $uv))
                        (f64x2.mul (local.get $o) (local.get $ib)))))))
              ;; the pushes on i, on a and on the two b
              (local.set $sx (f64x2.mul (local.get $y) (local.get $sx)))
              (local.set $sy (f64x2.mul (local.get $y) (local.get $sy)))
              (local.set $sz (f64x2.mul (local.get $y) (local.get $sz)))
              (local.set $bx (f64x2.mul (local.get $z) (local.get $bx)))
              (local.set $by (f64x2.mul (local.get $z) (local.get $by)))
              (local.set $bz (f64x2.mul (local.get $z) (local.get $bz)))
              (local.set $u (f64x2.mul (local.get $x) (local.get $ax)))
              (local.set $v (f64x2.mul (local.get $x) (local.get $ay)))
              (local.set $w (f64x2.mul (local.get $x) (local.get $az)))
              (local.set $ix (f64x2.add (local.get $ix) (f64x2.add (local.get $u) (local.get $bx))))
              (local.set $iy (f64x2.add (local.get $iy) (f64x2.add (local.get $v) (local.get $by))))
              (local.set $iz (f64x2.add (local.get $iz) (f64x2.add (local.get $w) (local.get $bz))))
              (local.set $jx (f64x2.add (local.get $jx) (f64x2.sub (local.get $sx) (local.get $u))))
              (local.set $jy (f64x2.add (local.get $jy) (f64x2.sub (local.get $sy) (local.get $v))))
              (local.set $jz (f64x2.add (local.get $jz) (f64x2.sub (local.get $sz) (local.get $w))))
              (local.set $bx (f64x2.add (local.get $bx) (local.get $sx)))
              (local.set $by (f64x2.add (local.get $by) (local.get $sy)))
              (local.set $bz (f64x2.add (local.get $bz) (local.get $sz)))
              (local.set $b0
                (i32.add (global.get $UPACK5)
                  (i32.shr_u (i32.sub (local.get $b0) (global.get $UNB5)) (i32.const 1))))
              (local.set $b1
                (i32.add (global.get $UPACK5)
                  (i32.shr_u (i32.sub (local.get $b1) (global.get $UNB5)) (i32.const 1))))
              (v128.store offset=0 (local.get $b0)
                (f64x2.sub (v128.load offset=0 (local.get $b0))
                  (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $bx) (local.get $by))))
              (f64.store offset=16 (local.get $b0)
                (f64.sub (f64.load offset=16 (local.get $b0)) (f64x2.extract_lane 0 (local.get $bz))))
              (v128.store offset=0 (local.get $b1)
                (f64x2.sub (v128.load offset=0 (local.get $b1))
                  (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $bx)
                    (local.get $by))))
              (f64.store offset=16 (local.get $b1)
                (f64.sub (f64.load offset=16 (local.get $b1)) (f64x2.extract_lane 1 (local.get $bz))))
              (local.set $t0 (i32.add (local.get $t0) (i32.const 4)))
              (local.set $t1 (i32.add (local.get $t1) (i32.const 4)))
              (br_if $b
                (i32.or (i32.lt_u (local.get $t0) (local.get $s0)) (i32.lt_u (local.get $t1) (local.get $s1))))))
          (v128.store offset=0 (local.get $fa)
            (f64x2.add (v128.load offset=0 (local.get $fa))
              (f64x2.add
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $jx) (local.get $jy))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $jx)
                  (local.get $jy)))))
          (f64.store offset=16 (local.get $fa)
            (f64.add (f64.load offset=16 (local.get $fa))
              (f64.add (f64x2.extract_lane 0 (local.get $jz)) (f64x2.extract_lane 1 (local.get $jz)))))
          (local.set $a (i32.add (local.get $a) (i32.const 64)))
          (local.set $fa (i32.add (local.get $fa) (i32.const 32)))
          (br_if $a (i32.lt_u (i32.add (local.get $a) (i32.const 64)) (local.get $q))))
        ;; 3. onto the seats, i's first, times the weight
        (local.set $all
          (f64.add (local.get $all)
            (f64.add (f64x2.extract_lane 0 (local.get $ei)) (f64x2.extract_lane 1 (local.get $ei)))))
        (v128.store offset=0 (local.get $seat)
          (f64x2.add (v128.load offset=0 (local.get $seat))
            (f64x2.mul (f64x2.splat (local.get $wf))
              (f64x2.add
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ix) (local.get $iy))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ix)
                  (local.get $iy))))))
        (f64.store offset=16 (local.get $seat)
          (f64.add (f64.load offset=16 (local.get $seat))
            (f64.mul (local.get $wf)
              (f64.add (f64x2.extract_lane 0 (local.get $iz)) (f64x2.extract_lane 1 (local.get $iz))))))
        (local.set $a (global.get $UNB5))
        (local.set $fa (global.get $UPACK5))
        (loop $out
          (local.set $b (i32.load offset=56 (local.get $a)))
          (v128.store offset=0 (local.get $b)
            (f64x2.add (v128.load offset=0 (local.get $b))
              (f64x2.mul (f64x2.splat (local.get $wf)) (v128.load offset=0 (local.get $fa)))))
          (f64.store offset=16 (local.get $b)
            (f64.add (f64.load offset=16 (local.get $b))
              (f64.mul (local.get $wf) (f64.load offset=16 (local.get $fa)))))
          (local.set $a (i32.add (local.get $a) (i32.const 64)))
          (local.set $fa (i32.add (local.get $fa) (i32.const 32)))
          (br_if $out (i32.lt_u (local.get $a) (local.get $q)))))
      (local.set $seat (i32.add (local.get $seat) (i32.const 96)))
      (local.set $row (i32.add (local.get $row) (i32.const 4)))
      (br_if $mol (i32.lt_u (local.get $row) (local.get $rows)))))
  (local.get $all))

(global $BT5 i32 (i32.const 0x86C2000))
(global $BB5 i32 (i32.const 0x6AD2000))
;; $b_count(n): every water's bendings from what it gathers.
(func $b_count (param $n i32)
  (local $i i32) (local $t i32) (local $end i32) (local $k i32) (local $x f64) (local $to i32) (local $a f64) (local $b f64) (local $c f64)
  (call $s_shape (f64.load offset=80 (global.get $WU5)) (f64.load offset=88 (global.get $WU5)) (f64.load offset=96 (global.get $WU5))
    (f64.load offset=104 (global.get $WU5)) (f64.load offset=112 (global.get $WU5)) (f64.load offset=56 (global.get $WU5)))
  (drop (call $s_partners (local.get $n)))
  (local.set $end (i32.add (i32.add (global.get $BT5) (i32.const 32)) (i32.shl (i32.load offset=0 (global.get $BT5)) (i32.const 5))))
  (loop $mol
    (drop (call $s_gather (local.get $i)))
    (local.set $a (f64.const 1.0))
    (local.set $b (f64.const 1.0))
    (local.set $c (f64.const 1.0))
    (local.set $t (i32.add (global.get $BT5) (i32.const 32)))
    (loop $number
      (local.set $k (i32.add (global.get $SROOM5) (i32.load offset=0 (local.get $t))))
      (local.set $x (f64.add (f64.load offset=256 (local.get $k)) (f64.load offset=264 (local.get $k))))
      (local.set $a (f64.add (local.get $a) (f64.mul (local.get $x) (f64.load offset=8 (local.get $t)))))
      (local.set $b (f64.add (local.get $b) (f64.mul (local.get $x) (f64.load offset=16 (local.get $t)))))
      (local.set $c (f64.add (local.get $c) (f64.mul (local.get $x) (f64.load offset=24 (local.get $t)))))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (br_if $number (i32.lt_u (local.get $t) (local.get $end))))
    (local.set $to (i32.add (global.get $BB5) (i32.shl (local.get $i) (i32.const 5))))
    (f64.store offset=0 (local.get $to) (f64.mul (f64.load offset=120 (global.get $WU5)) (local.get $a)))
    (f64.store offset=8 (local.get $to) (f64.mul (f64.load offset=128 (global.get $WU5)) (local.get $b)))
    (f64.store offset=16 (local.get $to) (f64.mul (f64.load offset=136 (global.get $WU5)) (local.get $c)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i) (local.get $n)))))
;; $b_join() -> f64x2: the slope of the bending's energy on the numbers of the centre @4 joins the square's own, lane 0;
;; the result mends the sum of v times slope, for this energy stands with the bending's.
(func $b_join (result v128)
  (local $t i32) (local $end i32) (local $k i32) (local $s f64) (local $e f64) (local $g i32)
  (if (i32.eqz (i32.load offset=0 (global.get $BT5))) (then (return (v128.const f64x2 0.0 0.0))))
  (local.set $g (i32.add (i32.add (global.get $BB5) (i32.const 0x10000)) (i32.shl (i32.load offset=4 (global.get $BT5)) (i32.const 5))))
  (local.set $t (i32.add (global.get $BT5) (i32.const 32)))
  (local.set $end (i32.add (local.get $t) (i32.shl (i32.load offset=0 (global.get $BT5)) (i32.const 5))))
  (loop $number
    (local.set $k (i32.add (global.get $SROOM5) (i32.load offset=0 (local.get $t))))
    (local.set $s
      (f64.add (f64.add (f64.mul (f64.load offset=0 (local.get $g)) (f64.load offset=8 (local.get $t)))
        (f64.mul (f64.load offset=8 (local.get $g)) (f64.load offset=16 (local.get $t))))
        (f64.mul (f64.load offset=16 (local.get $g)) (f64.load offset=24 (local.get $t)))))
    (f64.store offset=1344 (local.get $k) (f64.add (f64.load offset=1344 (local.get $k)) (local.get $s)))
    (local.set $e (f64.sub (local.get $e) (f64.mul (local.get $s) (f64.load offset=256 (local.get $k)))))
    (local.set $t (i32.add (local.get $t) (i32.const 32)))
    (br_if $number (i32.lt_u (local.get $t) (local.get $end))))
  (f64x2.replace_lane 0 (v128.const f64x2 0.0 0.0) (local.get $e)))
