;; src_s5s/9g_whole5.wat: the field and the pushes, src_s5u/9g_whole5.wat, with one edit of briefs/FINE.md B3:
;; $u_framed
;; refuses a frame under law 7 as under law 6. Every other line is the whole answer's text. Its first lines follow as
;; they stand.
;; =====================================================================================================
;; 9g_whole5.wat -- tier S5u, the field of all waters at every charge, and all the pushes.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Every molecule carries three charges. This fragment adds up, at each charge, the pull of all the others: the near
;;   ones pair by pair, and the far ones as a few long waves across the whole box. It hands that field to the answer
;;   (9h_answer5.wat), which says how each molecule bends. Then it runs the same road back: each charge and each bend
;;   push each other, pair by pair and wave by wave, and every push ends on the balls.
;;
;; WHY IT EXISTS.
;;   Law 5 cuts the field at 14 steps of the atom's ruler and bends a molecule toward its pairs one at a time. Law 6
;;   leaves nothing out: the clouds keep the pairs short, and the waves carry the rest (briefs/WHOLE.md, brief 26).
;;   Tests U0 to U5 and FU1, gate5u.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   FieldCloud.lean, `cloud_near` and `cloud_sum`: the pairs inside the cut and each molecule's own part make the
;;   whole field energy of the clouded charges; $u_feel is the pairs, $u_waves the waves less the own part.
;;   Seat.lean, `sum_kept`, `turning_kept` and `work_kept`: the push on a seat, shared by its weights, keeps the
;;   molecule's push, its turning and its work; $u_spread shares it.
;;   WholeWater.lean, `whole`: the law is the solves by pairs and what the answer holds past them; $u_run is that
;;   answer.
;;
;; SPEC.    engine/kernel/briefs/WHOLE.md, B1, B4, B5, B8 and B11.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/whole5.rs, parts 1 to 5, 7, 8, 10 and 11 of its head: `Cloud`,
;;          `near`, `turn`, `leaves`, and on `Form` `run`, `sites`, `pack`, `fields`, `closed`, `waves`, `dipoles`,
;;          `back`, `push`, `spread`; on `Waves` `charges`, `of_dipoles`, `field`, `on_dipoles`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; bohr and hartree but where a line says other).
;;   $WU5     the words of law 6. i32: refusals @0, why @4, fitted @8, off @16, and of the last pass the waves @20,
;;            the seats' pairs @24 and the pairs with a contact @28. f64: RC @32, R1 @40, kmax @48, rs @56, damping
;;            @64, C9 @72, q @80, w0 @88, the arm @96, the half angle's sine @104 and cosine @112, the bending along
;;            x, y, z @120 to @136, kJ/mol a hartree @144, bohr an angstrom @152 (9f_fit5u.wat writes these); the
;;            last whole pass's near third @160, bending @168, far third @176 and charges @184; the waves' height
;;            @192 and side @200; the last whole pass's energy @208, kJ/mol; the last pass's sizes @216, kJ/mol an
;;            angstrom.
;;   $UPASS5  from 0 to 4,095, a number in two lanes at each place of the clouds ($u_cloud): the small one @0, RC's
;;            @96, R1's @192, and RC's beside R1's @288; the seat's charge @384, a hydrogen's @400; f64 the box's
;;            side @416, one over it @424, the square of the look's reach @432, the waves' height @448, the box's
;;            volume @456, 4 pi over it @464, 2 pi over it @472, the least waves across @480 and along z @488; i32
;;            the columns of waves @496, the lane pairs of the charges @500 and of the seats @504; what one site
;;            gathers @512 to @623; 32 bytes of 0.0 @640.
;;   $UPOS5, $USITE5, $UAXIS5   96 bytes a molecule: its atoms, its charges' places, its axes; 32 bytes a line, x y z.
;;   $UFW5, $UFN5   the same of the field at its three charges, the whole one and the near one.
;;   $USLOPE5, $UTURN5, $UATOM5   the same of the pushes on its charges, the slopes on its axes, the pushes on its
;;            atoms.
;;   $UHEAD5, $UROWS5, $UFROM5, $ULIST5   the list of pairs ($u_list).
;;   $ULOOK5  the look's partners, molecule after molecule: their number i32 @0 of 8 bytes; 8 bytes a partner, its
;;            number i32 and its boxes across i16 and i16; then for each of the three charges a list of $u_sift's.
;;   $UPACK5  one molecule's partners in columns ($u_place); $u_far of 9h_answer5.wat has it after.
;;   $UPAIR5, $UPROW5   96 bytes a pair of seats: i and j i32, r2 @8, d x, y @16, z @32; the slopes b1, b2 of the
;;            whole cloud @48 and of the near one @64, b3 of the two @80. $UPROW5 has the first record of each
;;            molecule.
;;   $UNEAR5, $UNROW5   288 bytes a pair with a contact: i and j i32, i32 @8 whose bit 0 says that a hydrogen of i is
;;            under 8 bohr of j's oxygen and bit 1 the other way; the shift @16; the line of the oxygens x, y @32, z
;;            @48 and their distance @56; h and w @64 and their slopes @80; $u_arms's record of i @96 and of j @192.
;;   $UWAVE5  160 bytes a wave with its opposite: kz @0, twice its weight @8, the four sums of the charges @16, of m0
;;            @48, of m1 @80 and of P @112, kx and ky @144.
;;   $UPHASE5, $UWORKW5   the phases and the waves' work; the lines over $u_lone have their places.
;;   Written but owned by others: $F5. Added to: $UBENT5 (9h_answer5.wat). Read: $R5, side5 @648, scene5 @644 and ext5
;;   @888 of $HEAD0, llaw of $LW5, S4's exponential table $EXP4, $UPW5, $UPN5 and $UDIP5 (9h_answer5.wat).
;;
;; CALLS.     9h_answer5.wat: $u_answer, $u_far.
;; CALLED BY. 99_water5.wat: $m_forces calls $u_run after the sheets; m_set_frame and m_use_alloc $u_framed.
;;            9h_answer5.wat: $u_dipoles, $u_exp2, $u_zero. 9f_fit5u.wat: $u_sites, $u_fields, $u_waves.
;; EXPORTS.   u_energy, u_waves, u_high.
;; CERTIFIED. pins5u.json (PINS5U_SHAPE.md); gate5u.mjs, scripts5u.mjs, plants5u.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level.
;;   The partners of a molecule rise, their sites are columns, two columns are two lanes, and an odd count's last
;;   lane is a
;;   site at 1e9 with no charge: a partner more or less moves every lane after it. So $u_list may hold more pairs than
;;   a look keeps, and never fewer. A row that $u_sift leaves out would add 0.0 alone.
;;
;; CONSTANTS.
;;   4.375, 5.25, 1.875; 10.5, 7.5; 15.0; 2.1875, 1.3125, 0.3125   a cloud's slope over r, the next two, and its
;;           potential, over its radius (WHOLE.md B5; FieldCloud.lean). 3.0, 5.0   the same of a point.
;;   100.0, 6.0, 8.0, 5.0, 1.4   a pair has a record under 10 bohr; a contact's switch is from 6 to 8 bohr and the
;;           oxygens' from 8 to 10; the oxygens' two sizes are 1 at 5 bohr and fall by 1.4 and by 1 a bohr.
;;   10.0, 15.0, 6.0, -15.0   the switch over t from 0 to 1 and its slope over two bohr.
;;   0.6 and 0.0841 = 0.29 x 0.29   the list's room past the reach, angstrom, and the square of the most one oxygen
;;           has moved. 1000000000.0   the site that is none. 1.25, 4.0   the waves' height over the side: WHOLE.md
;;           B5.
;;   0x1.45f306dc9c883p-1 = 2 / pi; 0x1.921fb544p+0 and 0x1.0b4611a626331p-34, pi / 2 in two parts; six terms of the
;;           sine and six of the cosine: SPEC_L1 section 1, `loop1::CONSTANTS`.
;;   0x1.921fb54442d18p+2 = 2 pi, 0x1.921fb54442d18p+3 = 4 pi. 368, 294, 228, 170, 120, 78, 44, 18   the ratios of the
;;           terms of 105 j3(x) over the cube of x, times 2; 1.5   where the sum gives over to the closed form.
;;   0x1.8p+52 = 1.5 x 2^52, whose last bits hold a whole number; 0x1.800000001ff8p+52 has 1,023 x 128 more, S4's.
;;   208   a row of columns: 13 words of 16 bytes. 5,460 = 8 + 320 x 8 + 3 x (4 + 2 x 480)   what one molecule's look
;;           takes at the most. 480   the rows of 320 partners. 2,160 = 3 x 1,440 / 2   lane pairs. 69,120 = 2,160 x
;;           32; 2,211,840 = 32 x 69,120; 4,423,680 twice that. 46,080 = 1,440 x 32. 2,048 waves, 31 multiples.
;;   4096, 8192, 1024   the mask's bits: the waves, the second round, the far third. 7   k_column's scene.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the clouds and the pass's constants (whole5.rs, parts 1 and 3)

;; $u_cloud(to, r): A CLOUD OF RADIUS r IN TWO LANES, a radius a lane: 1/r @0, its powers 2 @16, 3 @32 and 5 @48, 15
;; times its power 7 @64, and r r @80 (referee `cloud`).
;;   to: 96 bytes. r: bohr. No result.
(func $u_cloud (param $to i32) (param $r v128)
  (local $a v128) (local $b v128) (local $c v128) (local $e v128)
  (local.set $a (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r)))
  (local.set $b (f64x2.mul (local.get $a) (local.get $a)))
  (local.set $c (f64x2.mul (local.get $b) (local.get $a)))
  (local.set $e (f64x2.mul (local.get $c) (local.get $b)))
  (v128.store offset=0 (local.get $to) (local.get $a))
  (v128.store offset=16 (local.get $to) (local.get $b))
  (v128.store offset=32 (local.get $to) (local.get $c))
  (v128.store offset=48 (local.get $to) (local.get $e))
  (v128.store offset=64 (local.get $to)
    (f64x2.mul (v128.const f64x2 15.0 15.0) (f64x2.mul (local.get $e) (local.get $b))))
  (v128.store offset=80 (local.get $to) (f64x2.mul (local.get $r) (local.get $r))))

;; $u_exp2(x) -> v128: e^x IN TWO LANES by S4's own table and lines, those of $z_given (referee `atom4::exp_k`).
;;   x: over -708. Result: e^x a lane. Reads EXP4. Writes nothing.
;; Must not break: r = (x - (k hi)) - (k lo), and the table's word plus its product and its rest.
(func $u_exp2 (param $x v128) (result v128)
  (local $ta v128) (local $tb v128) (local $t i32) (local $k v128) (local $q v128) (local $r v128)
  (local $p v128) (local $hi v128)
  (local.set $t (global.get $EXP4))
  (local.set $k (f64x2.nearest (f64x2.mul (local.get $x) (v128.load64_splat offset=0 (local.get $t)))))
  (local.set $q (f64x2.add (local.get $k) (v128.const f64x2 6755399441186688.0 6755399441186688.0)))
  (local.set $r
    (f64x2.sub
      (f64x2.sub (local.get $x) (f64x2.mul (local.get $k) (v128.load64_splat offset=8 (local.get $t))))
      (f64x2.mul (local.get $k) (v128.load64_splat offset=16 (local.get $t)))))
  (local.set $p
    (f64x2.add (local.get $r)
      (f64x2.mul
        (f64x2.mul (local.get $r) (local.get $r))
        (f64x2.add
          (v128.load64_splat offset=24 (local.get $t))
          (f64x2.mul (local.get $r)
            (f64x2.add
              (v128.load64_splat offset=32 (local.get $t))
              (f64x2.mul (local.get $r)
                (f64x2.add
                  (v128.load64_splat offset=40 (local.get $t))
                  (f64x2.mul (local.get $r) (v128.load64_splat offset=48 (local.get $t)))))))))))
  (local.set $ta
    (v128.load offset=64
      (i32.add (local.get $t)
        (i32.shl (i32.and (i32x4.extract_lane 0 (local.get $q)) (i32.const 127)) (i32.const 4)))))
  (local.set $tb
    (v128.load offset=64
      (i32.add (local.get $t)
        (i32.shl (i32.and (i32x4.extract_lane 2 (local.get $q)) (i32.const 127)) (i32.const 4)))))
  (local.set $hi (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ta) (local.get $tb)))
  (f64x2.mul
    (f64x2.add (local.get $hi)
      (f64x2.add
        (f64x2.mul (local.get $hi) (local.get $p))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ta) (local.get $tb))))
    (i64x2.shl (i64x2.shr_u (local.get $q) (i32.const 7)) (i32.const 52))))

;; $u_turned(x) -> v128 v128: THE COSINE AND THE SINE IN TWO LANES (referee `turn`; the walk's own constants of
;; SPEC_L1 section 1, on the quarter turn nearest).
;;   x: radians. Result: the cosine, then the sine. Reads and writes nothing.
;; Must not break: r = (x - (k P1)) - (k P2), and the two sums from their last term inward.
(func $u_turned (param $x v128) (result v128 v128)
  (local $odd v128) (local $k v128) (local $r v128) (local $y v128) (local $s v128) (local $c v128)
  (local $q v128)
  (local.set $k
    (f64x2.nearest (f64x2.mul (local.get $x) (v128.const f64x2 0x1.45f306dc9c883p-1 0x1.45f306dc9c883p-1))))
  (local.set $r
    (f64x2.sub
      (f64x2.sub (local.get $x) (f64x2.mul (local.get $k) (v128.const f64x2 0x1.921fb544p+0 0x1.921fb544p+0)))
      (f64x2.mul (local.get $k) (v128.const f64x2 0x1.0b4611a626331p-34 0x1.0b4611a626331p-34))))
  (local.set $y (f64x2.mul (local.get $r) (local.get $r)))
  (local.set $s
    (f64x2.add (local.get $r)
      (f64x2.mul
        (f64x2.mul (local.get $r) (local.get $y))
        (f64x2.add
          (v128.const f64x2 -0x1.5555555555549p-3 -0x1.5555555555549p-3)
          (f64x2.mul (local.get $y)
            (f64x2.add
              (v128.const f64x2 0x1.111111110f8a6p-7 0x1.111111110f8a6p-7)
              (f64x2.mul (local.get $y)
                (f64x2.add
                  (v128.const f64x2 -0x1.a01a019c161d5p-13 -0x1.a01a019c161d5p-13)
                  (f64x2.mul (local.get $y)
                    (f64x2.add
                      (v128.const f64x2 0x1.71de357b1fe7dp-19 0x1.71de357b1fe7dp-19)
                      (f64x2.mul (local.get $y)
                        (f64x2.add
                          (v128.const f64x2 -0x1.ae5e68a2b9cebp-26 -0x1.ae5e68a2b9cebp-26)
                          (f64x2.mul (local.get $y)
                            (v128.const f64x2 0x1.5d93a5acfd57cp-33 0x1.5d93a5acfd57cp-33))))))))))))))
  (local.set $c
    (f64x2.add
      (f64x2.sub (v128.const f64x2 1.0 1.0) (f64x2.mul (v128.const f64x2 0.5 0.5) (local.get $y)))
      (f64x2.mul
        (f64x2.mul (local.get $y) (local.get $y))
        (f64x2.add
          (v128.const f64x2 0x1.555555555554cp-5 0x1.555555555554cp-5)
          (f64x2.mul (local.get $y)
            (f64x2.add
              (v128.const f64x2 -0x1.6c16c16c15177p-10 -0x1.6c16c16c15177p-10)
              (f64x2.mul (local.get $y)
                (f64x2.add
                  (v128.const f64x2 0x1.a01a019cb159p-16 0x1.a01a019cb159p-16)
                  (f64x2.mul (local.get $y)
                    (f64x2.add
                      (v128.const f64x2 -0x1.27e4f809c52adp-22 -0x1.27e4f809c52adp-22)
                      (f64x2.mul (local.get $y)
                        (f64x2.add
                          (v128.const f64x2 0x1.1ee9ebdb4b1c4p-29 0x1.1ee9ebdb4b1c4p-29)
                          (f64x2.mul (local.get $y)
                            (v128.const f64x2 -0x1.8fae9be8838d4p-37 -0x1.8fae9be8838d4p-37))))))))))))))
  ;; the quarter: its first bit changes the two over, its second bit the sine's sign, and the cosine's that of the
  ;; quarter after
  (local.set $q (f64x2.add (local.get $k) (v128.const f64x2 6755399441055744.0 6755399441055744.0)))
  (local.set $odd (i64x2.sub (v128.const i64x2 0 0) (v128.and (local.get $q) (v128.const i64x2 1 1))))
  (v128.xor
    (v128.bitselect (local.get $s) (local.get $c) (local.get $odd))
    (i64x2.shl
      (v128.and (i64x2.add (local.get $q) (v128.const i64x2 1 1)) (v128.const i64x2 2 2))
      (i32.const 62)))
  (v128.xor
    (v128.bitselect (local.get $c) (local.get $s) (local.get $odd))
    (i64x2.shl (v128.and (local.get $q) (v128.const i64x2 2 2)) (i32.const 62))))

;; $u_begin(wn, wf): THE PASS'S CONSTANTS, once a pass, into UPASS5 from 0 (whole5.rs, part 1).
;;   wn, wf: the look. No result. Reads WU5, side5, ext5.
(func $u_begin (param $wn f64) (param $wf f64)
  (local $p i32) (local $rw f64) (local $rn f64) (local $r f64)
  (local.set $p (global.get $UPASS5))
  (local.set $rw (f64.load offset=32 (global.get $WU5)))  ;; RC
  (local.set $rn (f64.load offset=40 (global.get $WU5)))  ;; R1
  (call $u_cloud (local.get $p) (f64x2.splat (f64.load offset=56 (global.get $WU5))))
  (call $u_cloud (i32.add (local.get $p) (i32.const 672)) (f64x2.splat (select (f64.load offset=376 (global.get $WU5))
    (f64.load offset=56 (global.get $WU5)) (f64.ne (f64.load offset=376 (global.get $WU5)) (f64.const 0.0)))))
  (call $u_cloud (i32.add (local.get $p) (i32.const 96)) (f64x2.splat (local.get $rw)))
  (call $u_cloud (i32.add (local.get $p) (i32.const 192)) (f64x2.splat (local.get $rn)))
  (call $u_cloud
    (i32.add (local.get $p) (i32.const 288))
    (f64x2.replace_lane 1 (f64x2.splat (local.get $rw)) (local.get $rn)))
  ;; a cloud that the look does not have holds the square 0.0: no pair is under it
  (if (f64.eq (local.get $wf) (f64.const 0.0))
    (then
      (v128.store offset=368 (local.get $p)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (f64x2.splat (f64.const 0.0))
          (v128.load offset=368 (local.get $p)))))
    (else
      (if (f64.eq (local.get $wn) (local.get $wf))
        (then
          (v128.store offset=368 (local.get $p)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31
              (v128.load offset=368 (local.get $p))
              (f64x2.splat (f64.const 0.0))))))))
  (v128.store offset=384 (local.get $p)
    (f64x2.splat (f64.neg (f64.mul (f64.const 2.0) (f64.load offset=80 (global.get $WU5))))))
  (v128.store offset=400 (local.get $p) (f64x2.splat (f64.load offset=80 (global.get $WU5))))
  (f64.store offset=416 (local.get $p)
    (f64.mul (f64.load offset=648 (global.get $HEAD0)) (f64.load offset=152 (global.get $WU5))))  ;; side5
  (f64.store offset=424 (local.get $p) (f64.div (f64.const 1.0) (f64.load offset=416 (local.get $p))))
  (local.set $r
    (f64.add
      (select (local.get $rn) (local.get $rw) (f64.eq (local.get $wf) (f64.const 0.0)))
      (f64.mul (f64.const 2.0)
        (f64.mul (f64.load offset=888 (global.get $HEAD0)) (f64.load offset=152 (global.get $WU5))))))  ;; ext5
  (f64.store offset=432 (local.get $p) (f64.mul (local.get $r) (local.get $r))))

;; ---------------------------------------------------------------------------------------------
;; the sites (whole5.rs, part 2)

;; $u_sites(n): THE PLACES. Every molecule's three atoms in bohr, its charges' places (the seat and the two
;; hydrogens) and its three axes; and the pushes' regions from 0.0 (WHOLE.md B4; whole5.rs, part 2).
;;   n: n5. No result. Reads R5, WU5. Writes UPOS5, USITE5, UAXIS5; zeroes USLOPE5, UTURN5, UATOM5 and the words of
;;   the waves.
;; Must not break: the seat is ((v O) + (w0 H1)) + (w0 H2), v = 1 - (2 w0).
(func $u_sites (param $n i32)
  (local $b v128) (local $w v128) (local $v0 v128) (local $kx v128) (local $kz v128) (local $r i32)
  (local $o i32) (local $s i32) (local $a i32) (local $end i32) (local $ox v128) (local $oz v128)
  (local $px v128) (local $pz v128) (local $qx v128) (local $qz v128) (local $xx v128) (local $xz v128)
  (local $zx v128) (local $zz v128)
  (local.set $b (f64x2.splat (f64.load offset=152 (global.get $WU5))))
  (local.set $w (f64x2.splat (f64.load offset=88 (global.get $WU5))))  ;; w0
  (local.set $v0 (f64x2.sub (v128.const f64x2 1.0 1.0) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $w))))
  (local.set $kx
    (f64x2.div (v128.const f64x2 1.0 1.0)
      (f64x2.mul
        (f64x2.mul (v128.const f64x2 2.0 2.0) (f64x2.splat (f64.load offset=96 (global.get $WU5))))
        (f64x2.splat (f64.load offset=104 (global.get $WU5))))))
  (local.set $kz
    (f64x2.div (v128.const f64x2 1.0 1.0)
      (f64x2.mul
        (f64x2.mul (v128.const f64x2 2.0 2.0) (f64x2.splat (f64.load offset=96 (global.get $WU5))))
        (f64x2.splat (f64.load offset=112 (global.get $WU5))))))
  (call $u_zero (global.get $USLOPE5) (i32.mul (local.get $n) (i32.const 96)))
  (call $u_zero (global.get $UTURN5) (i32.mul (local.get $n) (i32.const 96)))
  (call $u_zero (global.get $UATOM5) (i32.mul (local.get $n) (i32.const 96)))
  (i32.store offset=20 (global.get $WU5) (i32.const 0))  ;; waves
  (i32.store offset=496 (global.get $UPASS5) (i32.const 0))  ;; columns
  (local.set $r (global.get $R5))
  (local.set $o (global.get $UPOS5))
  (local.set $s (global.get $USITE5))
  (local.set $a (global.get $UAXIS5))
  (local.set $end (i32.add (local.get $r) (i32.mul (local.get $n) (i32.const 72))))
  (block $done
    (loop $mol
      (br_if $done (i32.ge_u (local.get $r) (local.get $end)))
      ;; the atoms, x and y in one word and z in the next
      (local.set $ox (f64x2.mul (local.get $b) (v128.load offset=0 (local.get $r))))
      (local.set $oz (f64x2.mul (local.get $b) (v128.load64_zero offset=16 (local.get $r))))
      (local.set $px (f64x2.mul (local.get $b) (v128.load offset=24 (local.get $r))))
      (local.set $pz (f64x2.mul (local.get $b) (v128.load64_zero offset=40 (local.get $r))))
      (local.set $qx (f64x2.mul (local.get $b) (v128.load offset=48 (local.get $r))))
      (local.set $qz (f64x2.mul (local.get $b) (v128.load64_zero offset=64 (local.get $r))))
      (v128.store offset=0 (local.get $o) (local.get $ox))
      (v128.store offset=16 (local.get $o) (local.get $oz))
      (v128.store offset=32 (local.get $o) (local.get $px))
      (v128.store offset=48 (local.get $o) (local.get $pz))
      (v128.store offset=64 (local.get $o) (local.get $qx))
      (v128.store offset=80 (local.get $o) (local.get $qz))
      (v128.store offset=0 (local.get $s)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $v0) (local.get $ox)) (f64x2.mul (local.get $w) (local.get $px)))
          (f64x2.mul (local.get $w) (local.get $qx))))
      (v128.store offset=16 (local.get $s)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $v0) (local.get $oz)) (f64x2.mul (local.get $w) (local.get $pz)))
          (f64x2.mul (local.get $w) (local.get $qz))))
      (v128.store offset=32 (local.get $s) (local.get $px))
      (v128.store offset=48 (local.get $s) (local.get $pz))
      (v128.store offset=64 (local.get $s) (local.get $qx))
      (v128.store offset=80 (local.get $s) (local.get $qz))
      ;; the axes: x along the two hydrogens, z from the oxygen between them, y = z cross x
      (local.set $xx (f64x2.mul (local.get $kx) (f64x2.sub (local.get $px) (local.get $qx))))
      (local.set $xz (f64x2.mul (local.get $kx) (f64x2.sub (local.get $pz) (local.get $qz))))
      (local.set $zx
        (f64x2.mul (local.get $kz)
          (f64x2.sub
            (f64x2.add (local.get $px) (local.get $qx))
            (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $ox)))))
      (local.set $zz
        (f64x2.mul (local.get $kz)
          (f64x2.sub
            (f64x2.add (local.get $pz) (local.get $qz))
            (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $oz)))))
      (v128.store offset=0 (local.get $a) (local.get $xx))
      (v128.store offset=16 (local.get $a) (local.get $xz))
      (v128.store offset=64 (local.get $a) (local.get $zx))
      (v128.store offset=80 (local.get $a) (local.get $zz))
      (f64.store offset=32 (local.get $a)
        (f64.sub
          (f64.mul (f64x2.extract_lane 1 (local.get $zx)) (f64x2.extract_lane 0 (local.get $xz)))
          (f64.mul (f64x2.extract_lane 0 (local.get $zz)) (f64x2.extract_lane 1 (local.get $xx)))))
      (f64.store offset=40 (local.get $a)
        (f64.sub
          (f64.mul (f64x2.extract_lane 0 (local.get $zz)) (f64x2.extract_lane 0 (local.get $xx)))
          (f64.mul (f64x2.extract_lane 0 (local.get $zx)) (f64x2.extract_lane 0 (local.get $xz)))))
      (v128.store offset=48 (local.get $a) (f64x2.splat (f64.const 0.0)))
      (f64.store offset=48 (local.get $a)
        (f64.sub
          (f64.mul (f64x2.extract_lane 0 (local.get $zx)) (f64x2.extract_lane 1 (local.get $xx)))
          (f64.mul (f64x2.extract_lane 1 (local.get $zx)) (f64x2.extract_lane 0 (local.get $xx)))))
      (local.set $r (i32.add (local.get $r) (i32.const 72)))
      (local.set $o (i32.add (local.get $o) (i32.const 96)))
      (local.set $s (i32.add (local.get $s) (i32.const 96)))
      (local.set $a (i32.add (local.get $a) (i32.const 96)))
      (br $mol))))

;; $u_zero(p, bytes): zeros, 16 bytes a pass, from p while under p + bytes. No result.
(func $u_zero (param $p i32) (param $bytes i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $bytes)))
  (block $done
    (loop $word
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (v128.store offset=0 (local.get $p) (f64x2.splat (f64.const 0.0)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br $word))))

;; ---------------------------------------------------------------------------------------------
;; the pairs of molecules, a list of this fragment's own

;; $u_list(n): THE LIST. For each molecule the later ones whose oxygens stand under the whole look's reach and 0.6
;; angstrom more. It stands while the count, the side and the reach do and no oxygen is 0.29 angstrom from where it
;; was
;; laid: then no pair that a look keeps is out of it. Each look tests every entry again, so the list moves no bit.
;;   n: n5. No result. Reads R5, WU5, side5, ext5. Writes UHEAD5 (n i32 @0, side f64 @8, the list's reach f64 @16),
;;   UROWS5, UFROM5, ULIST5 (a later molecule's number, i16). Traps past ULIST5's end.
(func $u_list (param $n i32)
  (local $h i32) (local $side f64) (local $reach f64) (local $end i32) (local $r i32) (local $f0 i32)
  (local $d v128) (local $z f64) (local $vl v128) (local $vi v128) (local $r2 f64) (local $out i32)
  (local $i0 i32) (local $row i32) (local $zi v128) (local $j i32) (local $q i32) (local $e v128) (local $dz f64)
  (local.set $h (global.get $UHEAD5))
  (local.set $side (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  (local.set $reach
    (f64.add
      (f64.div
        (f64.max (f64.load offset=32 (global.get $WU5)) (f64.load offset=40 (global.get $WU5)))
        (f64.load offset=152 (global.get $WU5)))
      (f64.add
        (f64.mul (f64.const 2.0) (f64.load offset=888 (global.get $HEAD0)))
        (f64.const 0x1.3333333333333p-1))))  ;; ext5
  (local.set $end (i32.add (global.get $R5) (i32.mul (local.get $n) (i32.const 72))))
  (local.set $r (global.get $R5))
  (local.set $f0 (global.get $UFROM5))
  (block $lay
    (br_if $lay (i32.ne (i32.load offset=0 (local.get $h)) (local.get $n)))
    (br_if $lay (f64.ne (f64.load offset=8 (local.get $h)) (local.get $side)))
    (br_if $lay (f64.ne (f64.load offset=16 (local.get $h)) (local.get $reach)))
    ;; one pass: an oxygen's move since the list was laid
    (loop $moved
      (local.set $d (f64x2.sub (v128.load offset=0 (local.get $r)) (v128.load offset=0 (local.get $f0))))
      (local.set $z (f64.sub (f64.load offset=16 (local.get $r)) (f64.load offset=16 (local.get $f0))))
      (br_if $lay
        (i32.eqz
          (f64.lt
            (f64.add
              (f64.add
                (f64.mul (f64x2.extract_lane 0 (local.get $d)) (f64x2.extract_lane 0 (local.get $d)))
                (f64.mul (f64x2.extract_lane 1 (local.get $d)) (f64x2.extract_lane 1 (local.get $d))))
              (f64.mul (local.get $z) (local.get $z)))
            (f64.const 0x1.58793dd97f62bp-4))))
      (local.set $r (i32.add (local.get $r) (i32.const 72)))
      (local.set $f0 (i32.add (local.get $f0) (i32.const 24)))
      (br_if $moved (i32.lt_u (local.get $r) (local.get $end))))
    (return))
  (i32.store offset=0 (local.get $h) (local.get $n))
  (f64.store offset=8 (local.get $h) (local.get $side))
  (f64.store offset=16 (local.get $h) (local.get $reach))
  (local.set $vl (f64x2.splat (local.get $side)))
  (local.set $vi (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $vl)))
  (local.set $r2 (f64.mul (local.get $reach) (local.get $reach)))
  (local.set $out (global.get $ULIST5))
  (local.set $r (global.get $R5))
  (local.set $f0 (global.get $UFROM5))
  (local.set $i0 (i32.const 0))
  (loop $mol
    (local.set $row (i32.add (global.get $UROWS5) (i32.shl (local.get $i0) (i32.const 2))))
    (i32.store offset=0 (local.get $row) (local.get $out))
    (local.set $d (v128.load offset=0 (local.get $r)))
    (local.set $z (f64.load offset=16 (local.get $r)))
    (v128.store offset=0 (local.get $f0) (local.get $d))
    (f64.store offset=16 (local.get $f0) (local.get $z))
    (local.set $zi (f64x2.splat (local.get $z)))
    (if
        (i32.gt_u
          (i32.add (local.get $out) (i32.shl (i32.sub (local.get $n) (local.get $i0)) (i32.const 1)))
          (global.get $ULOOK5))
      (then
        (unreachable)))
    (local.set $j (i32.add (local.get $i0) (i32.const 1)))
    (local.set $q (i32.add (local.get $r) (i32.const 72)))
    ;; one pass: a later molecule, kept where its nearest place is under the reach
    (block $done
      (loop $other
        (br_if $done (i32.ge_u (local.get $q) (local.get $end)))
        (local.set $e (f64x2.sub (v128.load offset=0 (local.get $q)) (local.get $d)))
        (local.set $e
          (f64x2.sub (local.get $e)
            (f64x2.mul (local.get $vl) (f64x2.nearest (f64x2.mul (local.get $e) (local.get $vi))))))
        (local.set $e (f64x2.mul (local.get $e) (local.get $e)))
        (local.set $dz (f64.sub (f64.load offset=16 (local.get $q)) (local.get $z)))
        (i32.store16 offset=0 (local.get $out) (local.get $j))
        (local.set $out
          (i32.add (local.get $out)
            (i32.shl
              (f64.lt
                (f64.add
                  (f64.add (f64x2.extract_lane 0 (local.get $e)) (f64x2.extract_lane 1 (local.get $e)))
                  (f64.mul (local.get $dz) (local.get $dz)))
                (local.get $r2))
              (i32.const 1))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (local.set $q (i32.add (local.get $q) (i32.const 72)))
        (br $other)))
    (local.set $r (i32.add (local.get $r) (i32.const 72)))
    (local.set $f0 (i32.add (local.get $f0) (i32.const 24)))
    (local.set $i0 (i32.add (local.get $i0) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i0) (local.get $n))))
  (i32.store offset=0 (i32.add (global.get $UROWS5) (i32.shl (local.get $n) (i32.const 2))) (local.get $out)))

;; ---------------------------------------------------------------------------------------------
;; a pair with a contact (whole5.rs, part 4, the last piece)

;; $u_arms(h, o, t, to) -> i32: THE CONTACTS OF ONE SIDE, the giver's two hydrogens at the taker's oxygen, a hydrogen
;; a lane: the line from the oxygen, one over its length, the switched exponential and its slope.
;;   h: the giver's atoms in UPOS5. o: the taker's. t: the giver's shift to the taker, x and y, bohr. to: 96 bytes of
;;   the pair's record. Result: 1 where a hydrogen is under 8 bohr. Reads EXP4.
;; Must not break: the line is (H - O) + t, then times one over its length.
(func $u_arms (param $h i32) (param $o i32) (param $tx f64) (param $ty f64) (param $to i32) (result i32)
  (local $x v128) (local $y v128) (local $z v128) (local $l v128) (local $il v128) (local $t v128)
  (local $k v128) (local $sw v128) (local $ds v128) (local $e v128)
  (local.set $x
    (f64x2.add
      (f64x2.sub
        (v128.load64_lane offset=0 1
          (i32.add (local.get $h) (i32.const 64))
          (v128.load64_zero offset=0 (i32.add (local.get $h) (i32.const 32))))
        (v128.load64_splat offset=0 (local.get $o)))
      (f64x2.splat (local.get $tx))))
  (local.set $y
    (f64x2.add
      (f64x2.sub
        (v128.load64_lane offset=8 1
          (i32.add (local.get $h) (i32.const 64))
          (v128.load64_zero offset=8 (i32.add (local.get $h) (i32.const 32))))
        (v128.load64_splat offset=8 (local.get $o)))
      (f64x2.splat (local.get $ty))))
  (local.set $z
    (f64x2.sub
      (v128.load64_lane offset=16 1
        (i32.add (local.get $h) (i32.const 64))
        (v128.load64_zero offset=16 (i32.add (local.get $h) (i32.const 32))))
      (v128.load64_splat offset=16 (local.get $o))))
  (local.set $l
    (f64x2.sqrt
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
        (f64x2.mul (local.get $z) (local.get $z)))))
  (local.set $il (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $l)))
  (local.set $t
    (f64x2.pmin
      (f64x2.pmax
        (f64x2.mul (f64x2.sub (local.get $l) (v128.const f64x2 6.0 6.0)) (v128.const f64x2 0.5 0.5))
        (v128.const f64x2 0.0 0.0))
      (v128.const f64x2 1.0 1.0)))
  (local.set $k (f64x2.mul (local.get $t) (local.get $t)))
  (local.set $sw
    (f64x2.sub (v128.const f64x2 1.0 1.0)
      (f64x2.mul
        (f64x2.mul (local.get $k) (local.get $t))
        (f64x2.add
          (f64x2.sub (v128.const f64x2 10.0 10.0) (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $t)))
          (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $k))))))
  (local.set $ds
    (f64x2.mul
      (f64x2.mul (v128.const f64x2 -15.0 -15.0) (local.get $k))
      (f64x2.mul
        (f64x2.sub (v128.const f64x2 1.0 1.0) (local.get $t))
        (f64x2.sub (v128.const f64x2 1.0 1.0) (local.get $t)))))
  (local.set $e (call $u_exp2 (f64x2.neg (local.get $l))))
  (v128.store offset=0 (local.get $to) (f64x2.mul (local.get $x) (local.get $il)))
  (v128.store offset=16 (local.get $to) (f64x2.mul (local.get $y) (local.get $il)))
  (v128.store offset=32 (local.get $to) (f64x2.mul (local.get $z) (local.get $il)))
  (v128.store offset=48 (local.get $to) (local.get $il))
  (v128.store offset=64 (local.get $to) (f64x2.mul (local.get $sw) (local.get $e)))
  (v128.store offset=80 (local.get $to) (f64x2.mul (f64x2.sub (local.get $ds) (local.get $sw)) (local.get $e)))
  (i32.ne (i64x2.bitmask (f64x2.lt (local.get $l) (v128.const f64x2 8.0 8.0))) (i32.const 0)))

;; $u_touch(i, j, tx, ty, d, dz, r2, to): THE RECORD OF A PAIR WITH A CONTACT (WHOLE.md B6; SHARED's $UNEAR5).
;;   i, j: the molecules. tx, ty: j's shift, bohr. d, dz: from i's oxygen to j's. r2: its square, under 100. to: 288
;;   bytes. No result. Reads UPOS5, EXP4.
;; Must not break: the switch from 8 to 10 bohr and the two exponentials, h's of 1.4 in lane 0 and w's of 1 in lane 1.
(func $u_touch (param $i0 i32) (param $j i32) (param $tx f64) (param $ty f64) (param $d v128) (param $dz f64)
  (param $r2 f64) (param $to i32)
  (local $r v128) (local $ir v128) (local $pi i32) (local $pj i32) (local $ra v128) (local $t v128)
  (local $k v128) (local $sw v128) (local $ds v128) (local $e v128)
  (local.set $r (f64x2.splat (f64.sqrt (local.get $r2))))
  (local.set $ir (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r)))
  (local.set $pi (i32.add (global.get $UPOS5) (i32.mul (local.get $i0) (i32.const 96))))
  (local.set $pj (i32.add (global.get $UPOS5) (i32.mul (local.get $j) (i32.const 96))))
  (i32.store offset=0 (local.get $to) (local.get $i0))
  (i32.store offset=4 (local.get $to) (local.get $j))
  (i32.store offset=12 (local.get $to) (i32.const 0))
  (f64.store offset=16 (local.get $to) (local.get $tx))
  (f64.store offset=24 (local.get $to) (local.get $ty))
  (v128.store offset=32 (local.get $to) (f64x2.mul (local.get $d) (local.get $ir)))
  (f64.store offset=48 (local.get $to) (f64.mul (local.get $dz) (f64x2.extract_lane 0 (local.get $ir))))
  (f64.store offset=56 (local.get $to) (f64x2.extract_lane 0 (local.get $r)))
  (local.set $ra (v128.const f64x2 0x1.6666666666666p+0 1.0))
  (local.set $t
    (f64x2.pmin
      (f64x2.pmax
        (f64x2.mul (f64x2.sub (local.get $r) (v128.const f64x2 8.0 8.0)) (v128.const f64x2 0.5 0.5))
        (v128.const f64x2 0.0 0.0))
      (v128.const f64x2 1.0 1.0)))
  (local.set $k (f64x2.mul (local.get $t) (local.get $t)))
  (local.set $sw
    (f64x2.sub (v128.const f64x2 1.0 1.0)
      (f64x2.mul
        (f64x2.mul (local.get $k) (local.get $t))
        (f64x2.add
          (f64x2.sub (v128.const f64x2 10.0 10.0) (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $t)))
          (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $k))))))
  (local.set $ds
    (f64x2.mul
      (f64x2.mul (v128.const f64x2 -15.0 -15.0) (local.get $k))
      (f64x2.mul
        (f64x2.sub (v128.const f64x2 1.0 1.0) (local.get $t))
        (f64x2.sub (v128.const f64x2 1.0 1.0) (local.get $t)))))
  (local.set $e
    (call $u_exp2 (f64x2.neg (f64x2.mul (local.get $ra) (f64x2.sub (local.get $r) (v128.const f64x2 5.0 5.0))))))
  (v128.store offset=64 (local.get $to) (f64x2.mul (local.get $sw) (local.get $e)))
  (v128.store offset=80 (local.get $to)
    (f64x2.mul (f64x2.sub (local.get $ds) (f64x2.mul (local.get $ra) (local.get $sw))) (local.get $e)))
  (i32.store offset=8 (local.get $to)
    (i32.or
      (call $u_arms (local.get $pi) (local.get $pj) (f64.neg (local.get $tx)) (f64.neg (local.get $ty))
        (i32.add (local.get $to) (i32.const 96)))
      (i32.shl
        (call $u_arms (local.get $pj) (local.get $pi) (local.get $tx) (local.get $ty)
          (i32.add (local.get $to) (i32.const 192)))
        (i32.const 1)))))

;; ---------------------------------------------------------------------------------------------
;; the field (whole5.rs, part 4)

;; A molecule's partners stand in UPACK5, two sites to a row of 208 bytes, a site a lane: x @0, y @16, z @32, the
;; charge @48; the whole field's gain x, y, z @64, @80 and @96; the near one's @112, @128 and @144. The way back has
;; the push at @64, P of set 0 at @112 and P of set 1 at @160.

;; $u_shift(at, side) -> v128: a partner's shift from its two counts of boxes, i16 at at + 4: -(side times each).
(func $u_shift (param $at i32) (param $side v128) (result v128)
  (f64x2.neg
    (f64x2.mul (local.get $side)
      (f64x2.replace_lane 1
        (f64x2.splat (f64.convert_i32_s (i32.load16_s offset=4 (local.get $at))))
        (f64.convert_i32_s (i32.load16_s offset=6 (local.get $at)))))))

;; $u_sift(last, si, cut, to) -> i32: THE ROWS OF ONE SITE that have a lane under the cut: their number i32 at to,
;; then each row's place less UPACK5, over 16, i16. The rows left out would add 0.0 alone, so the field and the way
;; back read this list.
;;   last: past the rows. si: the site in USITE5. cut: its square, two lanes. Result: past the list.
(func $u_sift (param $last i32) (param $si i32) (param $cut0 i32) (param $to i32) (result i32)
  (local $p i32) (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $cut v128) (local $at i32)
  (local $x v128) (local $y v128) (local $z v128)
  (local.set $p (global.get $UPACK5))
  (local.set $x0 (v128.load64_splat offset=0 (local.get $si)))
  (local.set $y0 (v128.load64_splat offset=8 (local.get $si)))
  (local.set $z0 (v128.load64_splat offset=16 (local.get $si)))
  (local.set $cut (v128.load offset=0 (local.get $cut0)))
  (local.set $at (i32.add (local.get $to) (i32.const 4)))
  (loop $row
    (local.set $x (f64x2.sub (local.get $x0) (v128.load offset=0 (local.get $p))))
    (local.set $y (f64x2.sub (local.get $y0) (v128.load offset=16 (local.get $p))))
    (local.set $z (f64x2.sub (local.get $z0) (v128.load offset=32 (local.get $p))))
    (i32.store16 offset=0 (local.get $at)
      (i32.shr_u (i32.sub (local.get $p) (global.get $UPACK5)) (i32.const 4)))
    (local.set $at
      (i32.add (local.get $at)
        (i32.shl
          (v128.any_true
            (f64x2.lt
              (f64x2.add
                (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
                (f64x2.mul (local.get $z) (local.get $z)))
              (local.get $cut)))
          (i32.const 1))))
    (local.set $p (i32.add (local.get $p) (i32.const 208)))
    (br_if $row (i32.lt_u (local.get $p) (local.get $last))))
  (i32.store offset=0 (local.get $to)
    (i32.shr_u (i32.sub (local.get $at) (i32.add (local.get $to) (i32.const 4))) (i32.const 1)))
  (local.get $at))

;; $u_place(k, j, t): partner k's three sites into columns 3 k, 3 k + 1 and 3 k + 2 of UPACK5, moved by its shift,
;; with their charges.
;;   k: under 320. j: the molecule. t: its shift, x and y, bohr. No result. Reads USITE5, UPASS5.
(func $u_place (param $k i32) (param $j i32) (param $t v128)
  (local $s i32) (local $q i32) (local $a i32) (local $b v128) (local $c v128) (local $d v128)
  (local.set $s (i32.add (global.get $USITE5) (i32.mul (local.get $j) (i32.const 96))))
  (local.set $q (global.get $UPASS5))
  (local.set $a
    (i32.add (global.get $UPACK5)
      (i32.add
        (i32.mul (i32.shr_u (i32.mul (i32.const 3) (local.get $k)) (i32.const 1)) (i32.const 208))
        (i32.shl (i32.and (local.get $k) (i32.const 1)) (i32.const 3)))))
  (local.set $b (f64x2.add (v128.load offset=0 (local.get $s)) (local.get $t)))
  (local.set $c (f64x2.add (v128.load offset=32 (local.get $s)) (local.get $t)))
  (local.set $d (f64x2.add (v128.load offset=64 (local.get $s)) (local.get $t)))
  (v128.store64_lane offset=0 0 (local.get $a) (local.get $b))
  (v128.store64_lane offset=16 1 (local.get $a) (local.get $b))
  (f64.store offset=32 (local.get $a) (f64.load offset=16 (local.get $s)))
  (f64.store offset=48 (local.get $a) (f64.load offset=384 (local.get $q)))
  (local.set $a
    (i32.add (local.get $a) (select (i32.const 200) (i32.const 8) (i32.and (local.get $k) (i32.const 1)))))
  (v128.store64_lane offset=0 0 (local.get $a) (local.get $c))
  (v128.store64_lane offset=16 1 (local.get $a) (local.get $c))
  (f64.store offset=32 (local.get $a) (f64.load offset=48 (local.get $s)))
  (f64.store offset=48 (local.get $a) (f64.load offset=400 (local.get $q)))
  (local.set $a
    (i32.add (local.get $a) (select (i32.const 8) (i32.const 200) (i32.and (local.get $k) (i32.const 1)))))
  (v128.store64_lane offset=0 0 (local.get $a) (local.get $d))
  (v128.store64_lane offset=16 1 (local.get $a) (local.get $d))
  (f64.store offset=32 (local.get $a) (f64.load offset=80 (local.get $s)))
  (f64.store offset=48 (local.get $a) (f64.load offset=400 (local.get $q))))

;; $u_close(k) -> i32: the end of k partners' rows in UPACK5, an odd count's last lane a site at 1e9 on each axis with
;; the charge 0.0. Result: past the last row.
(func $u_close (param $k i32) (result i32)
  (local $c i32) (local $a i32)
  (local.set $c (i32.mul (i32.const 3) (local.get $k)))
  (if (i32.and (local.get $c) (i32.const 1))
    (then
      (local.set $a
        (i32.add (global.get $UPACK5) (i32.mul (i32.shr_u (local.get $c) (i32.const 1)) (i32.const 208))))
      (f64.store offset=8 (local.get $a) (f64.const 1000000000.0))
      (f64.store offset=24 (local.get $a) (f64.const 1000000000.0))
      (f64.store offset=40 (local.get $a) (f64.const 1000000000.0))
      (f64.store offset=56 (local.get $a) (f64.const 0.0))))
  (i32.add (global.get $UPACK5)
    (i32.mul (i32.shr_u (i32.add (local.get $c) (i32.const 1)) (i32.const 1)) (i32.const 208))))

;; $u_fields(n, wn, wf) -> f64: THE FIELD AT EVERY CHARGE by the clouds, and the look's two lists of pairs (WHOLE.md
;; B4; whole5.rs, part 4).
;;   n: n5. wn, wf: the look. Result: the energy of the charges inside the cut, hartree; 0.0 for a near look. Reads
;;   R5, UPOS5, USITE5, WU5. Writes UPASS5, UFW5, UFN5, in ULOOK5 a molecule's count, its partners (j i32, nx and ny
;;   i16) and its three lists of rows, UPAIR5, UPROW5, UNEAR5, UNROW5, the counts @24 and @28 of WU5.
;; Must not break: the partners rise, the sites of a molecule in turn, the columns by twos; a molecule's three sums,
;; then its partners'. Traps past a region's end.
(func $u_fields (param $n i32) (param $wn f64) (param $wf f64) (result f64)
  (local $i0 i32) (local $ue f64) (local $ps i32) (local $whole i32) (local $twice i32) (local $twain i32)
  (local $vl v128) (local $vi v128) (local $r2 f64) (local $look i32) (local $pair i32) (local $near i32)
  (local $oi i32) (local $d0 v128) (local $z0 f64) (local $at i32) (local $end i32) (local $head i32)
  (local $most i32) (local $j i32) (local $oj i32) (local $d v128) (local $e v128) (local $dz f64) (local $k i32)
  (local $c i32) (local $t v128) (local $a f64) (local $last i32) (local $s i32) (local $si i32) (local $q i32)
  (local $rows i32)
  (call $u_begin (local.get $wn) (local.get $wf))
  (call $u_list (local.get $n))
  (call $u_zero (global.get $UFW5) (i32.mul (local.get $n) (i32.const 96)))
  (call $u_zero (global.get $UFN5) (i32.mul (local.get $n) (i32.const 96)))
  (local.set $ps (global.get $UPASS5))
  (local.set $whole (f64.ne (local.get $wf) (f64.const 0.0)))
  (local.set $twice (i32.and (local.get $whole) (f64.ne (local.get $wn) (local.get $wf))))
  (local.set $twain (i32.or (local.get $twice) (i32.eqz (local.get $whole))))
  (local.set $vl (v128.load64_splat offset=416 (local.get $ps)))
  (local.set $vi (v128.load64_splat offset=424 (local.get $ps)))
  (local.set $r2 (f64.load offset=432 (local.get $ps)))
  (local.set $look (global.get $ULOOK5))
  (local.set $pair (global.get $UPAIR5))
  (local.set $near (global.get $UNEAR5))
  (loop $mol
    ;; room for one molecule: its count, 320 partners, and three lists of 480 rows
    (if (i32.gt_u (i32.add (local.get $look) (i32.const 5460)) (global.get $UPACK5))
      (then
        (unreachable)))
    (local.set $oi (i32.add (global.get $UPOS5) (i32.mul (local.get $i0) (i32.const 96))))
    (local.set $d0 (v128.load offset=0 (local.get $oi)))
    (local.set $z0 (f64.load offset=16 (local.get $oi)))
    (i32.store offset=0 (i32.add (global.get $UPROW5) (i32.shl (local.get $i0) (i32.const 2))) (local.get $pair))
    (i32.store offset=0 (i32.add (global.get $UNROW5) (i32.shl (local.get $i0) (i32.const 2))) (local.get $near))
    (local.set $at (i32.load offset=0 (i32.add (global.get $UROWS5) (i32.shl (local.get $i0) (i32.const 2)))))
    (local.set $end (i32.load offset=4 (i32.add (global.get $UROWS5) (i32.shl (local.get $i0) (i32.const 2)))))
    (local.set $head (local.get $look))
    (local.set $look (i32.add (local.get $look) (i32.const 8)))
    (local.set $most (i32.add (local.get $look) (i32.const 2560)))
    ;; one pass: an entry of the list, kept as a partner where its oxygen is under the look's reach. The nearest box
    ;; is the low bits of its number plus 1.5 x 2^52
    (block $done
      (loop $other
        (br_if $done (i32.ge_u (local.get $at) (local.get $end)))
        (local.set $j (i32.load16_u offset=0 (local.get $at)))
        (local.set $at (i32.add (local.get $at) (i32.const 2)))
        (local.set $oj (i32.add (global.get $UPOS5) (i32.mul (local.get $j) (i32.const 96))))
        (local.set $d (f64x2.sub (v128.load offset=0 (local.get $oj)) (local.get $d0)))
        (local.set $e
          (f64x2.add
            (f64x2.mul (local.get $d) (local.get $vi))
            (v128.const f64x2 6755399441055744.0 6755399441055744.0)))
        (local.set $d
          (f64x2.sub (local.get $d)
            (f64x2.mul (local.get $vl)
              (f64x2.sub (local.get $e) (v128.const f64x2 6755399441055744.0 6755399441055744.0)))))
        (local.set $d (f64x2.mul (local.get $d) (local.get $d)))
        (local.set $dz (f64.sub (f64.load offset=16 (local.get $oj)) (local.get $z0)))
        (if (i32.ge_u (local.get $look) (local.get $most))
          (then
            (unreachable)))
        (i32.store offset=0 (local.get $look) (local.get $j))
        (v128.store16_lane offset=4 0 (local.get $look) (local.get $e))
        (v128.store16_lane offset=6 4 (local.get $look) (local.get $e))
        (local.set $look
          (i32.add (local.get $look)
            (i32.shl
              (f64.lt
                (f64.add
                  (f64.add (f64x2.extract_lane 0 (local.get $d)) (f64x2.extract_lane 1 (local.get $d)))
                  (f64.mul (local.get $dz) (local.get $dz)))
                (local.get $r2))
              (i32.const 3))))
        (br $other)))
    (local.set $k (i32.shr_u (i32.sub (local.get $look) (i32.add (local.get $head) (i32.const 8))) (i32.const 3)))
    (i32.store offset=0 (local.get $head) (local.get $k))
    (if (local.get $k)
      (then
        ;; one pass: a partner's sites into the columns, and the pair's record where it has a contact
        (local.set $at (i32.add (local.get $head) (i32.const 8)))
        (local.set $c (i32.const 0))
        (loop $partner
          (local.set $j (i32.load offset=0 (local.get $at)))
          (local.set $t (call $u_shift (local.get $at) (local.get $vl)))
          (call $u_place (local.get $c) (local.get $j) (local.get $t))
          (local.set $oj (i32.add (global.get $UPOS5) (i32.mul (local.get $j) (i32.const 96))))
          (local.set $d
            (f64x2.add (f64x2.sub (v128.load offset=0 (local.get $oj)) (local.get $d0)) (local.get $t)))
          (local.set $e (f64x2.mul (local.get $d) (local.get $d)))
          (local.set $dz (f64.sub (f64.load offset=16 (local.get $oj)) (local.get $z0)))
          (local.set $a
            (f64.add
              (f64.add (f64x2.extract_lane 0 (local.get $e)) (f64x2.extract_lane 1 (local.get $e)))
              (f64.mul (local.get $dz) (local.get $dz))))
          (if (f64.lt (local.get $a) (f64.const 100.0))
            (then
              (if (i32.ge_u (local.get $near) (global.get $UPHI5))
                (then
                  (unreachable)))
              (call $u_touch (local.get $i0) (local.get $j)
                (f64x2.extract_lane 0 (local.get $t))
                (f64x2.extract_lane 1 (local.get $t))
                (local.get $d)
                (local.get $dz)
                (local.get $a)
                (local.get $near))
              (local.set $near (i32.add (local.get $near) (i32.const 288)))))
          (local.set $at (i32.add (local.get $at) (i32.const 8)))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br_if $partner (i32.lt_u (local.get $c) (local.get $k))))
        (local.set $last (call $u_close (local.get $k)))
        (call $u_still (local.get $last))
        ;; the three sites of the molecule against every column
        (local.set $s (i32.const 0))
        (loop $site
          (local.set $si
            (i32.add
              (i32.add (global.get $USITE5) (i32.mul (local.get $i0) (i32.const 96)))
              (i32.shl (local.get $s) (i32.const 5))))
          (local.set $q
            (select
              (i32.add (local.get $ps) (i32.const 400))
              (i32.add (local.get $ps) (i32.const 384))
              (local.get $s)))
          (local.set $rows (local.get $look))
          (local.set $look
            (call $u_sift (local.get $last) (local.get $si)
              (select
                (i32.add (local.get $ps) (i32.const 176))
                (i32.add (local.get $ps) (i32.const 272))
                (local.get $whole))
              (local.get $rows)))
          (if (local.get $whole)
            (then
              (call $u_feel (local.get $rows) (local.get $si) (local.get $q) (local.get $twice))
              (local.set $ue
                (f64.add (local.get $ue)
                  (f64.mul
                    (f64.load offset=0 (local.get $q))
                    (f64.add (f64.load offset=560 (local.get $ps)) (f64.load offset=568 (local.get $ps))))))
              (call $u_gains
                (i32.add
                  (i32.add (global.get $UFW5) (i32.mul (local.get $i0) (i32.const 96)))
                  (i32.shl (local.get $s) (i32.const 5)))
                (i32.add (local.get $ps) (i32.const 512)))
              (if (local.get $twice)
                (then
                  (call $u_gains
                    (i32.add
                      (i32.add (global.get $UFN5) (i32.mul (local.get $i0) (i32.const 96)))
                      (i32.shl (local.get $s) (i32.const 5)))
                    (i32.add (local.get $ps) (i32.const 576))))))
            (else
              (call $u_feel_near (local.get $rows) (local.get $si) (local.get $q))
              (call $u_gains
                (i32.add
                  (i32.add (global.get $UFN5) (i32.mul (local.get $i0) (i32.const 96)))
                  (i32.shl (local.get $s) (i32.const 5)))
                (i32.add (local.get $ps) (i32.const 576)))))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br_if $site (i32.lt_u (local.get $s) (i32.const 3))))
        (if (local.get $whole)
          (then
            (call $u_deal (global.get $UFW5)
              (i32.add (local.get $head) (i32.const 8))
              (local.get $k)
              (i32.add (global.get $UPACK5) (i32.const 64)))))
        (if (local.get $twain)
          (then
            (call $u_deal (global.get $UFN5)
              (i32.add (local.get $head) (i32.const 8))
              (local.get $k)
              (i32.add (global.get $UPACK5) (i32.const 112)))))
        ;; the seats' pairs
        (if
            (i32.gt_u
              (i32.add (local.get $pair) (i32.mul (local.get $k) (i32.const 96)))
              (i32.add (global.get $UPAIR5) (i32.const 11059200)))  ;; 115,200 x 96
          (then
            (unreachable)))
        (local.set $pair
          (call $u_seats (local.get $i0) (local.get $k)
            (i32.add (local.get $head) (i32.const 8))
            (local.get $pair)))))
    (local.set $i0 (i32.add (local.get $i0) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i0) (local.get $n))))
  (i32.store offset=0 (i32.add (global.get $UPROW5) (i32.shl (local.get $n) (i32.const 2))) (local.get $pair))
  (i32.store offset=0 (i32.add (global.get $UNROW5) (i32.shl (local.get $n) (i32.const 2))) (local.get $near))
  (i32.store offset=24 (global.get $WU5)
    (i32.div_u (i32.sub (local.get $pair) (global.get $UPAIR5)) (i32.const 96)))  ;; seats' pairs
  (i32.store offset=28 (global.get $WU5)
    (i32.div_u (i32.sub (local.get $near) (global.get $UNEAR5)) (i32.const 288)))  ;; pairs with a contact
  (local.get $ue))

;; $u_still(last): the gains of UPACK5's rows from 0.0, from the first row to last. No result.
(func $u_still (param $last i32)
  (local $p i32)
  (local.set $p (global.get $UPACK5))
  (loop $row
    (v128.store offset=64 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=80 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=96 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=112 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=128 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=144 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (local.set $p (i32.add (local.get $p) (i32.const 208)))
    (br_if $row (i32.lt_u (local.get $p) (local.get $last)))))

;; $u_gains(to, from): x, y, z f64 at to gain the lanes' sums of the three words of two lanes at from. No result.
(func $u_gains (param $to i32) (param $a i32)
  (f64.store offset=0 (local.get $to)
    (f64.add
      (f64.load offset=0 (local.get $to))
      (f64.add (f64.load offset=0 (local.get $a)) (f64.load offset=8 (local.get $a)))))
  (f64.store offset=8 (local.get $to)
    (f64.add
      (f64.load offset=8 (local.get $to))
      (f64.add (f64.load offset=16 (local.get $a)) (f64.load offset=24 (local.get $a)))))
  (f64.store offset=16 (local.get $to)
    (f64.add
      (f64.load offset=16 (local.get $to))
      (f64.add (f64.load offset=32 (local.get $a)) (f64.load offset=40 (local.get $a))))))

;; $u_deal(base, look, k, from): THE PARTNERS' OWN: each partner's three sites gain what their columns gathered.
;;   base: a region of 96 bytes a molecule. look: the k partners. from: the x word of UPACK5's first row, y and z 16
;;   and 32 bytes on. No result.
(func $u_deal (param $base i32) (param $look i32) (param $k i32) (param $a i32)
  (local $end i32) (local $p i32) (local $q i32)
  (local.set $end (i32.add (local.get $look) (i32.shl (local.get $k) (i32.const 3))))
  ;; one pass: two partners, three rows of columns; an odd last one has the first row and a lane of the second
  (loop $two_
    (local.set $p (i32.add (local.get $base) (i32.mul (i32.load offset=0 (local.get $look)) (i32.const 96))))
    (call $u_join (local.get $p) (i32.add (local.get $p) (i32.const 32)) (local.get $a))
    (local.set $look (i32.add (local.get $look) (i32.const 8)))
    (if (i32.lt_u (local.get $look) (local.get $end))
      (then
        (local.set $q (i32.add (local.get $base) (i32.mul (i32.load offset=0 (local.get $look)) (i32.const 96))))
        (call $u_join
          (i32.add (local.get $p) (i32.const 64))
          (local.get $q)
          (i32.add (local.get $a) (i32.const 208)))
        (call $u_join
          (i32.add (local.get $q) (i32.const 32))
          (i32.add (local.get $q) (i32.const 64))
          (i32.add (local.get $a) (i32.const 416))))
      (else
        (v128.store offset=64 (local.get $p)
          (f64x2.add
            (v128.load offset=64 (local.get $p))
            (call $pair_xy (i32.add (local.get $a) (i32.const 208)))))
        (f64.store offset=80 (local.get $p)
          (f64.add (f64.load offset=80 (local.get $p)) (f64.load offset=240 (local.get $a))))))
    (local.set $look (i32.add (local.get $look) (i32.const 8)))
    (local.set $a (i32.add (local.get $a) (i32.const 624)))
    (br_if $two_ (i32.lt_u (local.get $look) (local.get $end)))))

;; $u_join(p, q, a): the site at p gains lane 0 of the row at a, x, y and z, and the site at q lane 1. No result.
(func $u_join (param $p i32) (param $q i32) (param $a i32)
  (local $x v128) (local $y v128)
  (local.set $x (v128.load offset=0 (local.get $a)))
  (local.set $y (v128.load offset=16 (local.get $a)))
  (v128.store offset=0 (local.get $p)
    (f64x2.add
      (v128.load offset=0 (local.get $p))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))))
  (v128.store offset=0 (local.get $q)
    (f64x2.add
      (v128.load offset=0 (local.get $q))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (f64.store offset=16 (local.get $p)
    (f64.add (f64.load offset=16 (local.get $p)) (f64.load offset=32 (local.get $a))))
  (f64.store offset=16 (local.get $q)
    (f64.add (f64.load offset=16 (local.get $q)) (f64.load offset=40 (local.get $a)))))

;; $u_feel(rows, si, q, twice): ONE SITE AND ALL ITS COLUMNS, a whole look: d from the column to the site, the near
;; water's slope less the whole cloud's under the cut, the site's gain, the columns', the energy; with twice the near
;; cloud's gains as well.
;;   rows: $u_sift's list. si: the site in USITE5. q: its charge in two lanes. No result. Writes the lanes at UPASS5 +
;;   512, 528, 544 (the gain), 560 (the energy), 576, 592, 608 (the near gain).
;; Must not break: (Qc h) d for the site and (Q h) d for the column; under rs the small cloud stands for the point.
(func $u_feel (param $rows i32) (param $si i32) (param $q i32) (param $twice i32)
  (local $ax v128) (local $ay v128) (local $az v128) (local $bx v128) (local $by v128) (local $bz v128)
  (local $ue v128) (local $ps i32) (local $at i32) (local $end i32) (local $x0 v128) (local $y0 v128)
  (local $z0 v128) (local $qs v128) (local $cut v128) (local $j2 v128) (local $j3 v128) (local $j1 v128)
  (local $ka v128) (local $kb v128) (local $kc v128) (local $pa v128) (local $pb v128) (local $pc v128)
  (local $p i32) (local $x v128) (local $y v128) (local $z v128) (local $r2 v128) (local $in_ v128)
  (local $g v128) (local $h v128) (local $b v128) (local $s v128) (local $u v128) (local $qc v128)
  (local $e v128) (local $t v128)
  (local.set $ps (global.get $UPASS5))
  (local.set $at (i32.add (local.get $rows) (i32.const 4)))
  (local.set $end (i32.add (local.get $at) (i32.shl (i32.load offset=0 (local.get $rows)) (i32.const 1))))
  (local.set $x0 (v128.load64_splat offset=0 (local.get $si)))
  (local.set $y0 (v128.load64_splat offset=8 (local.get $si)))
  (local.set $z0 (v128.load64_splat offset=16 (local.get $si)))
  (local.set $qs (v128.load offset=0 (local.get $q)))
  (local.set $cut (v128.load offset=176 (local.get $ps)))
  (local.set $j2 (v128.load offset=112 (local.get $ps)))
  (local.set $j3 (v128.load offset=128 (local.get $ps)))
  (local.set $j1 (v128.load offset=96 (local.get $ps)))
  (local.set $ka (f64x2.splat (f64.const 4.375)))
  (local.set $kb (f64x2.splat (f64.const 5.25)))
  (local.set $kc (f64x2.splat (f64.const 1.875)))
  (local.set $pa (f64x2.splat (f64.const 2.1875)))
  (local.set $pb (f64x2.splat (f64.const 1.3125)))
  (local.set $pc (f64x2.splat (f64.const 0.3125)))
  (block $done
    (loop $row
      (br_if $done (i32.ge_u (local.get $at) (local.get $end)))
      (local.set $p
        (i32.add (global.get $UPACK5) (i32.shl (i32.load16_u offset=0 (local.get $at)) (i32.const 4))))
      (local.set $at (i32.add (local.get $at) (i32.const 2)))
      (local.set $x (f64x2.sub (local.get $x0) (v128.load offset=0 (local.get $p))))
      (local.set $y (f64x2.sub (local.get $y0) (v128.load offset=16 (local.get $p))))
      (local.set $z (f64x2.sub (local.get $z0) (v128.load offset=32 (local.get $p))))
      (local.set $r2
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
          (f64x2.mul (local.get $z) (local.get $z))))
      (local.set $in_ (f64x2.lt (local.get $r2) (local.get $cut)))
      (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
      (local.set $h (f64x2.sqrt (local.get $g)))
      (local.set $b (f64x2.mul (local.get $g) (local.get $h)))
      (local.set $s (f64x2.lt (local.get $r2) (v128.load offset=80 (local.get $ps))))
      (if (v128.any_true (local.get $s))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=16 (local.get $ps))))
          (local.set $b
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=32 (local.get $ps))
                (f64x2.sub (local.get $ka)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc))))))
              (local.get $b)
              (local.get $s)))
          (local.set $h
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=0 (local.get $ps))
                (f64x2.sub (local.get $pa)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (local.get $pa)
                      (f64x2.mul (local.get $u)
                        (f64x2.sub (local.get $pb) (f64x2.mul (local.get $u) (local.get $pc))))))))
              (local.get $h)
              (local.get $s)))))
      (local.set $qc (v128.load offset=48 (local.get $p)))
      (local.set $u (f64x2.mul (local.get $r2) (local.get $j2)))
      (local.set $e
        (v128.and
          (f64x2.sub (local.get $b)
            (f64x2.mul (local.get $j3)
              (f64x2.sub (local.get $ka)
                (f64x2.mul (local.get $u)
                  (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc)))))))
          (local.get $in_)))
      (local.set $ue
        (f64x2.add (local.get $ue)
          (f64x2.mul (local.get $qc)
            (v128.and
              (f64x2.sub (local.get $h)
                (f64x2.mul (local.get $j1)
                  (f64x2.sub (local.get $pa)
                    (f64x2.mul (local.get $u)
                      (f64x2.sub (local.get $pa)
                        (f64x2.mul (local.get $u)
                          (f64x2.sub (local.get $pb) (f64x2.mul (local.get $u) (local.get $pc)))))))))
              (local.get $in_)))))
      (local.set $t (f64x2.mul (local.get $qc) (local.get $e)))
      (local.set $ax (f64x2.add (local.get $ax) (f64x2.mul (local.get $t) (local.get $x))))
      (local.set $ay (f64x2.add (local.get $ay) (f64x2.mul (local.get $t) (local.get $y))))
      (local.set $az (f64x2.add (local.get $az) (f64x2.mul (local.get $t) (local.get $z))))
      (local.set $t (f64x2.mul (local.get $qs) (local.get $e)))
      (v128.store offset=64 (local.get $p)
        (f64x2.sub (v128.load offset=64 (local.get $p)) (f64x2.mul (local.get $t) (local.get $x))))
      (v128.store offset=80 (local.get $p)
        (f64x2.sub (v128.load offset=80 (local.get $p)) (f64x2.mul (local.get $t) (local.get $y))))
      (v128.store offset=96 (local.get $p)
        (f64x2.sub (v128.load offset=96 (local.get $p)) (f64x2.mul (local.get $t) (local.get $z))))
      (if (local.get $twice)
        (then
          (local.set $in_ (f64x2.lt (local.get $r2) (v128.load offset=272 (local.get $ps))))
          (if (v128.any_true (local.get $in_))
            (then
              (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=208 (local.get $ps))))
              (local.set $e
                (v128.and
                  (f64x2.sub (local.get $b)
                    (f64x2.mul
                      (v128.load offset=224 (local.get $ps))
                      (f64x2.sub (local.get $ka)
                        (f64x2.mul (local.get $u)
                          (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc)))))))
                  (local.get $in_)))
              (local.set $t (f64x2.mul (local.get $qc) (local.get $e)))
              (local.set $bx (f64x2.add (local.get $bx) (f64x2.mul (local.get $t) (local.get $x))))
              (local.set $by (f64x2.add (local.get $by) (f64x2.mul (local.get $t) (local.get $y))))
              (local.set $bz (f64x2.add (local.get $bz) (f64x2.mul (local.get $t) (local.get $z))))
              (local.set $t (f64x2.mul (local.get $qs) (local.get $e)))
              (v128.store offset=112 (local.get $p)
                (f64x2.sub (v128.load offset=112 (local.get $p)) (f64x2.mul (local.get $t) (local.get $x))))
              (v128.store offset=128 (local.get $p)
                (f64x2.sub (v128.load offset=128 (local.get $p)) (f64x2.mul (local.get $t) (local.get $y))))
              (v128.store offset=144 (local.get $p)
                (f64x2.sub (v128.load offset=144 (local.get $p)) (f64x2.mul (local.get $t) (local.get $z))))))))
      (br $row)))
  (v128.store offset=512 (local.get $ps) (local.get $ax))
  (v128.store offset=528 (local.get $ps) (local.get $ay))
  (v128.store offset=544 (local.get $ps) (local.get $az))
  (v128.store offset=560 (local.get $ps) (local.get $ue))
  (v128.store offset=576 (local.get $ps) (local.get $bx))
  (v128.store offset=592 (local.get $ps) (local.get $by))
  (v128.store offset=608 (local.get $ps) (local.get $bz)))

;; $u_feel_near(rows, si, q): the same of a near look: the near cloud's gains alone, and no energy.
;;   As $u_feel. Writes the lanes at UPASS5 + 576, 592 and 608.
(func $u_feel_near (param $rows i32) (param $si i32) (param $q i32)
  (local $bx v128) (local $by v128) (local $bz v128) (local $ps i32) (local $at i32) (local $end i32)
  (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $qs v128) (local $cut v128) (local $j2 v128)
  (local $j3 v128) (local $ka v128) (local $kb v128) (local $kc v128) (local $p i32) (local $x v128)
  (local $y v128) (local $z v128) (local $r2 v128) (local $in_ v128) (local $g v128) (local $b v128)
  (local $s v128) (local $u v128) (local $e v128) (local $t v128)
  (local.set $ps (global.get $UPASS5))
  (local.set $at (i32.add (local.get $rows) (i32.const 4)))
  (local.set $end (i32.add (local.get $at) (i32.shl (i32.load offset=0 (local.get $rows)) (i32.const 1))))
  (local.set $x0 (v128.load64_splat offset=0 (local.get $si)))
  (local.set $y0 (v128.load64_splat offset=8 (local.get $si)))
  (local.set $z0 (v128.load64_splat offset=16 (local.get $si)))
  (local.set $qs (v128.load offset=0 (local.get $q)))
  (local.set $cut (v128.load offset=272 (local.get $ps)))
  (local.set $j2 (v128.load offset=208 (local.get $ps)))
  (local.set $j3 (v128.load offset=224 (local.get $ps)))
  (local.set $ka (f64x2.splat (f64.const 4.375)))
  (local.set $kb (f64x2.splat (f64.const 5.25)))
  (local.set $kc (f64x2.splat (f64.const 1.875)))
  (block $done
    (loop $row
      (br_if $done (i32.ge_u (local.get $at) (local.get $end)))
      (local.set $p
        (i32.add (global.get $UPACK5) (i32.shl (i32.load16_u offset=0 (local.get $at)) (i32.const 4))))
      (local.set $at (i32.add (local.get $at) (i32.const 2)))
      (local.set $x (f64x2.sub (local.get $x0) (v128.load offset=0 (local.get $p))))
      (local.set $y (f64x2.sub (local.get $y0) (v128.load offset=16 (local.get $p))))
      (local.set $z (f64x2.sub (local.get $z0) (v128.load offset=32 (local.get $p))))
      (local.set $r2
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
          (f64x2.mul (local.get $z) (local.get $z))))
      (local.set $in_ (f64x2.lt (local.get $r2) (local.get $cut)))
      (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
      (local.set $b (f64x2.mul (local.get $g) (f64x2.sqrt (local.get $g))))
      (local.set $s (f64x2.lt (local.get $r2) (v128.load offset=80 (local.get $ps))))
      (if (v128.any_true (local.get $s))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=16 (local.get $ps))))
          (local.set $b
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=32 (local.get $ps))
                (f64x2.sub (local.get $ka)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc))))))
              (local.get $b)
              (local.get $s)))))
      (local.set $u (f64x2.mul (local.get $r2) (local.get $j2)))
      (local.set $e
        (v128.and
          (f64x2.sub (local.get $b)
            (f64x2.mul (local.get $j3)
              (f64x2.sub (local.get $ka)
                (f64x2.mul (local.get $u)
                  (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc)))))))
          (local.get $in_)))
      (local.set $t (f64x2.mul (v128.load offset=48 (local.get $p)) (local.get $e)))
      (local.set $bx (f64x2.add (local.get $bx) (f64x2.mul (local.get $t) (local.get $x))))
      (local.set $by (f64x2.add (local.get $by) (f64x2.mul (local.get $t) (local.get $y))))
      (local.set $bz (f64x2.add (local.get $bz) (f64x2.mul (local.get $t) (local.get $z))))
      (local.set $t (f64x2.mul (local.get $qs) (local.get $e)))
      (v128.store offset=112 (local.get $p)
        (f64x2.sub (v128.load offset=112 (local.get $p)) (f64x2.mul (local.get $t) (local.get $x))))
      (v128.store offset=128 (local.get $p)
        (f64x2.sub (v128.load offset=128 (local.get $p)) (f64x2.mul (local.get $t) (local.get $y))))
      (v128.store offset=144 (local.get $p)
        (f64x2.sub (v128.load offset=144 (local.get $p)) (f64x2.mul (local.get $t) (local.get $z))))
      (br $row)))
  (v128.store offset=576 (local.get $ps) (local.get $bx))
  (v128.store offset=592 (local.get $ps) (local.get $by))
  (v128.store offset=608 (local.get $ps) (local.get $bz)))

;; $u_seats(i, k, look, to) -> i32: THE SEATS' PAIRS OF ONE MOLECULE, those under the look's cut, with the slopes b1,
;; b2 and b3 of the near water less each cloud, the whole's in lane 0 and the near one's in lane 1 (SHARED's $UPAIR5).
;;   i: the molecule. look: its k partners. to: where the first record goes. Result: past the last. Reads UPACK5,
;;   UPASS5.
(func $u_seats (param $i0 i32) (param $k i32) (param $look i32) (param $to i32) (result i32)
  (local $c i32) (local $ps i32) (local $si i32) (local $x0 f64) (local $y0 f64) (local $z0 f64)
  (local $cut v128) (local $most f64) (local $p i32) (local $x f64) (local $y f64) (local $z f64) (local $r2 f64)
  (local $g f64) (local $b1 f64) (local $b2 f64) (local $b3 f64) (local $u1 f64) (local $r v128)
  (local $in_ v128) (local $u v128) (local $a v128) (local $b v128)
  (local.set $ps (global.get $UPASS5))
  (local.set $si (i32.add (global.get $USITE5) (i32.mul (local.get $i0) (i32.const 96))))
  (local.set $x0 (f64.load offset=0 (local.get $si)))
  (local.set $y0 (f64.load offset=8 (local.get $si)))
  (local.set $z0 (f64.load offset=16 (local.get $si)))
  (local.set $cut (v128.load offset=368 (local.get $ps)))
  (local.set $most (f64.max (f64x2.extract_lane 0 (local.get $cut)) (f64x2.extract_lane 1 (local.get $cut))))
  (loop $partner
    (local.set $p
      (i32.add (global.get $UPACK5)
        (i32.add
          (i32.mul (i32.shr_u (i32.mul (i32.const 3) (local.get $c)) (i32.const 1)) (i32.const 208))
          (i32.shl (i32.and (local.get $c) (i32.const 1)) (i32.const 3)))))
    (local.set $x (f64.sub (local.get $x0) (f64.load offset=0 (local.get $p))))
    (local.set $y (f64.sub (local.get $y0) (f64.load offset=16 (local.get $p))))
    (local.set $z (f64.sub (local.get $z0) (f64.load offset=32 (local.get $p))))
    (local.set $r2
      (f64.add
        (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $y) (local.get $y)))
        (f64.mul (local.get $z) (local.get $z))))
    (if (f64.lt (local.get $r2) (local.get $most))
      (then
        (local.set $g (f64.div (f64.const 1.0) (local.get $r2)))
        (local.set $b1 (f64.mul (local.get $g) (f64.sqrt (local.get $g))))
        (local.set $b2 (f64.mul (f64.mul (f64.const 3.0) (local.get $b1)) (local.get $g)))
        (local.set $b3 (f64.mul (f64.mul (f64.const 5.0) (local.get $b2)) (local.get $g)))
        (if (f64.lt (local.get $r2) (f64.load offset=752 (local.get $ps)))
          (then
            (local.set $u1 (f64.mul (local.get $r2) (f64.load offset=688 (local.get $ps))))
            (local.set $b1
              (f64.mul
                (f64.load offset=704 (local.get $ps))
                (f64.sub (f64.const 4.375)
                  (f64.mul (local.get $u1)
                    (f64.sub (f64.const 5.25) (f64.mul (local.get $u1) (f64.const 1.875)))))))
            (local.set $b2
              (f64.mul
                (f64.load offset=720 (local.get $ps))
                (f64.sub (f64.const 10.5) (f64.mul (local.get $u1) (f64.const 7.5)))))
            (local.set $b3 (f64.load offset=736 (local.get $ps)))))
        (local.set $r (f64x2.splat (local.get $r2)))
        (local.set $in_ (f64x2.lt (local.get $r) (local.get $cut)))
        (local.set $u (f64x2.mul (local.get $r) (v128.load offset=304 (local.get $ps))))
        (local.set $a
          (v128.and
            (f64x2.sub (f64x2.splat (local.get $b1))
              (f64x2.mul
                (v128.load offset=320 (local.get $ps))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875)))))))
            (local.get $in_)))
        (local.set $b
          (v128.and
            (f64x2.sub (f64x2.splat (local.get $b2))
              (f64x2.mul
                (v128.load offset=336 (local.get $ps))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5)))))
            (local.get $in_)))
        (i32.store offset=0 (local.get $to) (local.get $i0))
        (i32.store offset=4 (local.get $to) (i32.load offset=0 (local.get $look)))
        (f64.store offset=8 (local.get $to) (local.get $r2))
        (f64.store offset=16 (local.get $to) (local.get $x))
        (f64.store offset=24 (local.get $to) (local.get $y))
        (f64.store offset=32 (local.get $to) (local.get $z))
        (f64.store offset=40 (local.get $to) (f64.const 0.0))
        (v128.store offset=48 (local.get $to)
          (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b)))
        (v128.store offset=64 (local.get $to)
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))
        (v128.store offset=80 (local.get $to)
          (v128.and
            (f64x2.sub (f64x2.splat (local.get $b3)) (v128.load offset=352 (local.get $ps)))
            (local.get $in_)))
        (local.set $to (i32.add (local.get $to) (i32.const 96)))))
    (local.set $look (i32.add (local.get $look) (i32.const 8)))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br_if $partner (i32.lt_u (local.get $c) (local.get $k))))
  (local.get $to))

;; ---------------------------------------------------------------------------------------------
;; the way back (whole5.rs, part 7)

;; $u_back(n, wn, wf): THE CHARGES AND P PUSH EACH OTHER, over the pairs that $u_fields kept (WHOLE.md B5; whole5.rs,
;;   part 7). As $u_fields. No result. Reads ULOOK5, USITE5, UPW5, UPN5, UPASS5. Adds to USLOPE5.
;; Must not break: the columns are those of the field, in its order.
(func $u_back (param $n i32) (param $wn f64) (param $wf f64)
  (local $i0 i32) (local $ps i32) (local $whole i32) (local $twice i32) (local $vl v128) (local $first i32)
  (local $look i32) (local $k i32) (local $c i32) (local $e i32) (local $j i32) (local $last i32)
  (local $rows i32) (local $s i32) (local $at i32) (local $q i32)
  (local.set $ps (global.get $UPASS5))
  (local.set $whole (f64.ne (local.get $wf) (f64.const 0.0)))
  (local.set $twice (i32.and (local.get $whole) (f64.ne (local.get $wn) (local.get $wf))))
  (local.set $vl (v128.load64_splat offset=416 (local.get $ps)))
  (local.set $first (select (global.get $UPW5) (global.get $UPN5) (local.get $whole)))
  (local.set $look (global.get $ULOOK5))
  (loop $mol
    (local.set $k (i32.load offset=0 (local.get $look)))
    (local.set $look (i32.add (local.get $look) (i32.const 8)))
    (if (local.get $k)
      (then
        (local.set $c (i32.const 0))
        (loop $partner
          (local.set $e (i32.add (local.get $look) (i32.shl (local.get $c) (i32.const 3))))
          (local.set $j (i32.load offset=0 (local.get $e)))
          (call $u_place (local.get $c) (local.get $j) (call $u_shift (local.get $e) (local.get $vl)))
          (call $u_pack (local.get $c)
            (i32.add (local.get $first) (i32.mul (local.get $j) (i32.const 96)))
            (i32.add (global.get $UPACK5) (i32.const 112)))
          (if (local.get $twice)
            (then
              (call $u_pack (local.get $c)
                (i32.add (global.get $UPN5) (i32.mul (local.get $j) (i32.const 96)))
                (i32.add (global.get $UPACK5) (i32.const 160)))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br_if $partner (i32.lt_u (local.get $c) (local.get $k))))
        (local.set $last (call $u_close (local.get $k)))
        (call $u_hush (local.get $last) (i32.and (local.get $k) (i32.const 1)))
        (local.set $rows (i32.add (local.get $look) (i32.shl (local.get $k) (i32.const 3))))
        (local.set $s (i32.const 0))
        (loop $site
          (local.set $at
            (i32.add (i32.mul (local.get $i0) (i32.const 96)) (i32.shl (local.get $s) (i32.const 5))))
          (local.set $q
            (select
              (i32.add (local.get $ps) (i32.const 400))
              (i32.add (local.get $ps) (i32.const 384))
              (local.get $s)))
          (if (local.get $whole)
            (then
              (call $u_shove (local.get $rows)
                (i32.add (global.get $USITE5) (local.get $at))
                (local.get $q)
                (i32.add (global.get $UPW5) (local.get $at))
                (i32.add (global.get $UPN5) (local.get $at))
                (local.get $twice)))
            (else
              (call $u_shove_near (local.get $rows)
                (i32.add (global.get $USITE5) (local.get $at))
                (local.get $q)
                (i32.add (global.get $UPN5) (local.get $at)))))
          (call $u_gains
            (i32.add (global.get $USLOPE5) (local.get $at))
            (i32.add (local.get $ps) (i32.const 512)))
          (local.set $rows
            (i32.add
              (i32.add (local.get $rows) (i32.const 4))
              (i32.shl (i32.load offset=0 (local.get $rows)) (i32.const 1))))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br_if $site (i32.lt_u (local.get $s) (i32.const 3))))
        (call $u_deal (global.get $USLOPE5) (local.get $look) (local.get $k)
          (i32.add (global.get $UPACK5) (i32.const 64)))
        (local.set $look (local.get $rows))))
    (local.set $i0 (i32.add (local.get $i0) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i0) (local.get $n)))))

;; $u_pack(k, from, to): three sites' x, y, z of 32 bytes a site into columns 3 k, 3 k + 1 and 3 k + 2, at the word
;; to of UPACK5's first row. No result.
(func $u_pack (param $k i32) (param $s i32) (param $to i32)
  (local $a i32)
  (local.set $a
    (i32.add (local.get $to)
      (i32.add
        (i32.mul (i32.shr_u (i32.mul (i32.const 3) (local.get $k)) (i32.const 1)) (i32.const 208))
        (i32.shl (i32.and (local.get $k) (i32.const 1)) (i32.const 3)))))
  (f64.store offset=0 (local.get $a) (f64.load offset=0 (local.get $s)))
  (f64.store offset=16 (local.get $a) (f64.load offset=8 (local.get $s)))
  (f64.store offset=32 (local.get $a) (f64.load offset=16 (local.get $s)))
  (local.set $a
    (i32.add (local.get $a) (select (i32.const 200) (i32.const 8) (i32.and (local.get $k) (i32.const 1)))))
  (f64.store offset=0 (local.get $a) (f64.load offset=32 (local.get $s)))
  (f64.store offset=16 (local.get $a) (f64.load offset=40 (local.get $s)))
  (f64.store offset=32 (local.get $a) (f64.load offset=48 (local.get $s)))
  (local.set $a
    (i32.add (local.get $a) (select (i32.const 8) (i32.const 200) (i32.and (local.get $k) (i32.const 1)))))
  (f64.store offset=0 (local.get $a) (f64.load offset=64 (local.get $s)))
  (f64.store offset=16 (local.get $a) (f64.load offset=72 (local.get $s)))
  (f64.store offset=32 (local.get $a) (f64.load offset=80 (local.get $s))))

;; $u_hush(last, odd): the pushes of UPACK5's rows from 0.0, and P of the lane past an odd count 0.0. No result.
(func $u_hush (param $last i32) (param $odd i32)
  (local $p i32)
  (local.set $p (global.get $UPACK5))
  (loop $row
    (v128.store offset=64 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=80 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (v128.store offset=96 (local.get $p) (f64x2.splat (f64.const 0.0)))
    (local.set $p (i32.add (local.get $p) (i32.const 208)))
    (br_if $row (i32.lt_u (local.get $p) (local.get $last))))
  (if (local.get $odd)
    (then
      (local.set $p (i32.sub (local.get $last) (i32.const 208)))
      (f64.store offset=120 (local.get $p) (f64.const 0.0))
      (f64.store offset=136 (local.get $p) (f64.const 0.0))
      (f64.store offset=152 (local.get $p) (f64.const 0.0))
      (f64.store offset=168 (local.get $p) (f64.const 0.0))
      (f64.store offset=184 (local.get $p) (f64.const 0.0))
      (f64.store offset=200 (local.get $p) (f64.const 0.0)))))

;; $u_shove(rows, si, q, pw, pn, twice): ONE SITE AND ALL ITS COLUMNS on the way back, a whole look: v = (Qc P) - (Q
;; Pc), and the push (h1 v) - ((h2 (v.d)) d); with twice the near one's gain is added before the sums take it.
;;   rows, si, q, twice: as $u_feel. pw, pn: the site's P of the whole set and of the near one. No result. Writes the
;;   lanes at UPASS5 + 512, 528 and 544.
(func $u_shove (param $rows i32) (param $si i32) (param $q i32) (param $pw i32) (param $pn i32) (param $twice i32)
  (local $ax v128) (local $ay v128) (local $az v128) (local $ps i32) (local $at i32) (local $end i32)
  (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $qs v128) (local $wx v128) (local $wy v128)
  (local $wz v128) (local $nx v128) (local $ny v128) (local $nz v128) (local $cut v128) (local $j2 v128)
  (local $j3 v128) (local $j5 v128) (local $ka v128) (local $kb v128) (local $kc v128) (local $kd v128)
  (local $ke v128) (local $p i32) (local $x v128) (local $y v128) (local $z v128) (local $r2 v128)
  (local $in_ v128) (local $g v128) (local $b v128) (local $c v128) (local $s v128) (local $u v128)
  (local $qc v128) (local $h1 v128) (local $vx v128) (local $vy v128) (local $vz v128) (local $e v128)
  (local $gx v128) (local $gy v128) (local $gz v128)
  (local.set $ps (global.get $UPASS5))
  (local.set $at (i32.add (local.get $rows) (i32.const 4)))
  (local.set $end (i32.add (local.get $at) (i32.shl (i32.load offset=0 (local.get $rows)) (i32.const 1))))
  (local.set $x0 (v128.load64_splat offset=0 (local.get $si)))
  (local.set $y0 (v128.load64_splat offset=8 (local.get $si)))
  (local.set $z0 (v128.load64_splat offset=16 (local.get $si)))
  (local.set $qs (v128.load offset=0 (local.get $q)))
  (local.set $wx (v128.load64_splat offset=0 (local.get $pw)))
  (local.set $wy (v128.load64_splat offset=8 (local.get $pw)))
  (local.set $wz (v128.load64_splat offset=16 (local.get $pw)))
  (local.set $nx (v128.load64_splat offset=0 (local.get $pn)))
  (local.set $ny (v128.load64_splat offset=8 (local.get $pn)))
  (local.set $nz (v128.load64_splat offset=16 (local.get $pn)))
  (local.set $cut (v128.load offset=176 (local.get $ps)))
  (local.set $j2 (v128.load offset=112 (local.get $ps)))
  (local.set $j3 (v128.load offset=128 (local.get $ps)))
  (local.set $j5 (v128.load offset=144 (local.get $ps)))
  (local.set $ka (f64x2.splat (f64.const 4.375)))
  (local.set $kb (f64x2.splat (f64.const 5.25)))
  (local.set $kc (f64x2.splat (f64.const 1.875)))
  (local.set $kd (f64x2.splat (f64.const 10.5)))
  (local.set $ke (f64x2.splat (f64.const 7.5)))
  (block $done
    (loop $row
      (br_if $done (i32.ge_u (local.get $at) (local.get $end)))
      (local.set $p
        (i32.add (global.get $UPACK5) (i32.shl (i32.load16_u offset=0 (local.get $at)) (i32.const 4))))
      (local.set $at (i32.add (local.get $at) (i32.const 2)))
      (local.set $x (f64x2.sub (local.get $x0) (v128.load offset=0 (local.get $p))))
      (local.set $y (f64x2.sub (local.get $y0) (v128.load offset=16 (local.get $p))))
      (local.set $z (f64x2.sub (local.get $z0) (v128.load offset=32 (local.get $p))))
      (local.set $r2
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
          (f64x2.mul (local.get $z) (local.get $z))))
      (local.set $in_ (f64x2.lt (local.get $r2) (local.get $cut)))
      (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
      (local.set $b (f64x2.mul (local.get $g) (f64x2.sqrt (local.get $g))))
      (local.set $c (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b)) (local.get $g)))
      (local.set $s (f64x2.lt (local.get $r2) (v128.load offset=80 (local.get $ps))))
      (if (v128.any_true (local.get $s))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=16 (local.get $ps))))
          (local.set $b
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=32 (local.get $ps))
                (f64x2.sub (local.get $ka)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc))))))
              (local.get $b)
              (local.get $s)))
          (local.set $c
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=48 (local.get $ps))
                (f64x2.sub (local.get $kd) (f64x2.mul (local.get $u) (local.get $ke))))
              (local.get $c)
              (local.get $s)))))
      (local.set $qc (v128.load offset=48 (local.get $p)))
      (local.set $u (f64x2.mul (local.get $r2) (local.get $j2)))
      (local.set $h1
        (v128.and
          (f64x2.sub (local.get $b)
            (f64x2.mul (local.get $j3)
              (f64x2.sub (local.get $ka)
                (f64x2.mul (local.get $u)
                  (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc)))))))
          (local.get $in_)))
      (local.set $vx
        (f64x2.sub
          (f64x2.mul (local.get $qc) (local.get $wx))
          (f64x2.mul (local.get $qs) (v128.load offset=112 (local.get $p)))))
      (local.set $vy
        (f64x2.sub
          (f64x2.mul (local.get $qc) (local.get $wy))
          (f64x2.mul (local.get $qs) (v128.load offset=128 (local.get $p)))))
      (local.set $vz
        (f64x2.sub
          (f64x2.mul (local.get $qc) (local.get $wz))
          (f64x2.mul (local.get $qs) (v128.load offset=144 (local.get $p)))))
      (local.set $e
        (f64x2.mul
          (v128.and
            (f64x2.sub (local.get $c)
              (f64x2.mul (local.get $j5) (f64x2.sub (local.get $kd) (f64x2.mul (local.get $u) (local.get $ke)))))
            (local.get $in_))
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $vx) (local.get $x)) (f64x2.mul (local.get $vy) (local.get $y)))
            (f64x2.mul (local.get $vz) (local.get $z)))))
      (local.set $gx
        (f64x2.sub (f64x2.mul (local.get $h1) (local.get $vx)) (f64x2.mul (local.get $e) (local.get $x))))
      (local.set $gy
        (f64x2.sub (f64x2.mul (local.get $h1) (local.get $vy)) (f64x2.mul (local.get $e) (local.get $y))))
      (local.set $gz
        (f64x2.sub (f64x2.mul (local.get $h1) (local.get $vz)) (f64x2.mul (local.get $e) (local.get $z))))
      (if (local.get $twice)
        (then
          (local.set $in_ (f64x2.lt (local.get $r2) (v128.load offset=272 (local.get $ps))))
          (if (v128.any_true (local.get $in_))
            (then
              (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=208 (local.get $ps))))
              (local.set $h1
                (v128.and
                  (f64x2.sub (local.get $b)
                    (f64x2.mul
                      (v128.load offset=224 (local.get $ps))
                      (f64x2.sub (local.get $ka)
                        (f64x2.mul (local.get $u)
                          (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc)))))))
                  (local.get $in_)))
              (local.set $vx
                (f64x2.sub
                  (f64x2.mul (local.get $qc) (local.get $nx))
                  (f64x2.mul (local.get $qs) (v128.load offset=160 (local.get $p)))))
              (local.set $vy
                (f64x2.sub
                  (f64x2.mul (local.get $qc) (local.get $ny))
                  (f64x2.mul (local.get $qs) (v128.load offset=176 (local.get $p)))))
              (local.set $vz
                (f64x2.sub
                  (f64x2.mul (local.get $qc) (local.get $nz))
                  (f64x2.mul (local.get $qs) (v128.load offset=192 (local.get $p)))))
              (local.set $e
                (f64x2.mul
                  (v128.and
                    (f64x2.sub (local.get $c)
                      (f64x2.mul
                        (v128.load offset=240 (local.get $ps))
                        (f64x2.sub (local.get $kd) (f64x2.mul (local.get $u) (local.get $ke)))))
                    (local.get $in_))
                  (f64x2.add
                    (f64x2.add
                      (f64x2.mul (local.get $vx) (local.get $x))
                      (f64x2.mul (local.get $vy) (local.get $y)))
                    (f64x2.mul (local.get $vz) (local.get $z)))))
              (local.set $gx
                (f64x2.add (local.get $gx)
                  (f64x2.sub
                    (f64x2.mul (local.get $h1) (local.get $vx))
                    (f64x2.mul (local.get $e) (local.get $x)))))
              (local.set $gy
                (f64x2.add (local.get $gy)
                  (f64x2.sub
                    (f64x2.mul (local.get $h1) (local.get $vy))
                    (f64x2.mul (local.get $e) (local.get $y)))))
              (local.set $gz
                (f64x2.add (local.get $gz)
                  (f64x2.sub
                    (f64x2.mul (local.get $h1) (local.get $vz))
                    (f64x2.mul (local.get $e) (local.get $z)))))))))
      (local.set $ax (f64x2.add (local.get $ax) (local.get $gx)))
      (local.set $ay (f64x2.add (local.get $ay) (local.get $gy)))
      (local.set $az (f64x2.add (local.get $az) (local.get $gz)))
      (v128.store offset=64 (local.get $p) (f64x2.sub (v128.load offset=64 (local.get $p)) (local.get $gx)))
      (v128.store offset=80 (local.get $p) (f64x2.sub (v128.load offset=80 (local.get $p)) (local.get $gy)))
      (v128.store offset=96 (local.get $p) (f64x2.sub (v128.load offset=96 (local.get $p)) (local.get $gz)))
      (br $row)))
  (v128.store offset=512 (local.get $ps) (local.get $ax))
  (v128.store offset=528 (local.get $ps) (local.get $ay))
  (v128.store offset=544 (local.get $ps) (local.get $az)))

;; $u_shove_near(rows, si, q, pn): the same of a near look, whose P stands at UPACK5's words of set 0.
;;   As $u_shove.
(func $u_shove_near (param $rows i32) (param $si i32) (param $q i32) (param $pn i32)
  (local $ax v128) (local $ay v128) (local $az v128) (local $ps i32) (local $at i32) (local $end i32)
  (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $qs v128) (local $nx v128) (local $ny v128)
  (local $nz v128) (local $cut v128) (local $j2 v128) (local $j3 v128) (local $j5 v128) (local $ka v128)
  (local $kb v128) (local $kc v128) (local $kd v128) (local $ke v128) (local $p i32) (local $x v128)
  (local $y v128) (local $z v128) (local $r2 v128) (local $in_ v128) (local $g v128) (local $b v128)
  (local $c v128) (local $s v128) (local $u v128) (local $qc v128) (local $h1 v128) (local $vx v128)
  (local $vy v128) (local $vz v128) (local $e v128) (local $gx v128) (local $gy v128) (local $gz v128)
  (local.set $ps (global.get $UPASS5))
  (local.set $at (i32.add (local.get $rows) (i32.const 4)))
  (local.set $end (i32.add (local.get $at) (i32.shl (i32.load offset=0 (local.get $rows)) (i32.const 1))))
  (local.set $x0 (v128.load64_splat offset=0 (local.get $si)))
  (local.set $y0 (v128.load64_splat offset=8 (local.get $si)))
  (local.set $z0 (v128.load64_splat offset=16 (local.get $si)))
  (local.set $qs (v128.load offset=0 (local.get $q)))
  (local.set $nx (v128.load64_splat offset=0 (local.get $pn)))
  (local.set $ny (v128.load64_splat offset=8 (local.get $pn)))
  (local.set $nz (v128.load64_splat offset=16 (local.get $pn)))
  (local.set $cut (v128.load offset=272 (local.get $ps)))
  (local.set $j2 (v128.load offset=208 (local.get $ps)))
  (local.set $j3 (v128.load offset=224 (local.get $ps)))
  (local.set $j5 (v128.load offset=240 (local.get $ps)))
  (local.set $ka (f64x2.splat (f64.const 4.375)))
  (local.set $kb (f64x2.splat (f64.const 5.25)))
  (local.set $kc (f64x2.splat (f64.const 1.875)))
  (local.set $kd (f64x2.splat (f64.const 10.5)))
  (local.set $ke (f64x2.splat (f64.const 7.5)))
  (block $done
    (loop $row
      (br_if $done (i32.ge_u (local.get $at) (local.get $end)))
      (local.set $p
        (i32.add (global.get $UPACK5) (i32.shl (i32.load16_u offset=0 (local.get $at)) (i32.const 4))))
      (local.set $at (i32.add (local.get $at) (i32.const 2)))
      (local.set $x (f64x2.sub (local.get $x0) (v128.load offset=0 (local.get $p))))
      (local.set $y (f64x2.sub (local.get $y0) (v128.load offset=16 (local.get $p))))
      (local.set $z (f64x2.sub (local.get $z0) (v128.load offset=32 (local.get $p))))
      (local.set $r2
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
          (f64x2.mul (local.get $z) (local.get $z))))
      (local.set $in_ (f64x2.lt (local.get $r2) (local.get $cut)))
      (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
      (local.set $b (f64x2.mul (local.get $g) (f64x2.sqrt (local.get $g))))
      (local.set $c (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b)) (local.get $g)))
      (local.set $s (f64x2.lt (local.get $r2) (v128.load offset=80 (local.get $ps))))
      (if (v128.any_true (local.get $s))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=16 (local.get $ps))))
          (local.set $b
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=32 (local.get $ps))
                (f64x2.sub (local.get $ka)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc))))))
              (local.get $b)
              (local.get $s)))
          (local.set $c
            (v128.bitselect
              (f64x2.mul
                (v128.load offset=48 (local.get $ps))
                (f64x2.sub (local.get $kd) (f64x2.mul (local.get $u) (local.get $ke))))
              (local.get $c)
              (local.get $s)))))
      (local.set $qc (v128.load offset=48 (local.get $p)))
      (local.set $u (f64x2.mul (local.get $r2) (local.get $j2)))
      (local.set $h1
        (v128.and
          (f64x2.sub (local.get $b)
            (f64x2.mul (local.get $j3)
              (f64x2.sub (local.get $ka)
                (f64x2.mul (local.get $u)
                  (f64x2.sub (local.get $kb) (f64x2.mul (local.get $u) (local.get $kc)))))))
          (local.get $in_)))
      (local.set $vx
        (f64x2.sub
          (f64x2.mul (local.get $qc) (local.get $nx))
          (f64x2.mul (local.get $qs) (v128.load offset=112 (local.get $p)))))
      (local.set $vy
        (f64x2.sub
          (f64x2.mul (local.get $qc) (local.get $ny))
          (f64x2.mul (local.get $qs) (v128.load offset=128 (local.get $p)))))
      (local.set $vz
        (f64x2.sub
          (f64x2.mul (local.get $qc) (local.get $nz))
          (f64x2.mul (local.get $qs) (v128.load offset=144 (local.get $p)))))
      (local.set $e
        (f64x2.mul
          (v128.and
            (f64x2.sub (local.get $c)
              (f64x2.mul (local.get $j5) (f64x2.sub (local.get $kd) (f64x2.mul (local.get $u) (local.get $ke)))))
            (local.get $in_))
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $vx) (local.get $x)) (f64x2.mul (local.get $vy) (local.get $y)))
            (f64x2.mul (local.get $vz) (local.get $z)))))
      (local.set $gx
        (f64x2.sub (f64x2.mul (local.get $h1) (local.get $vx)) (f64x2.mul (local.get $e) (local.get $x))))
      (local.set $gy
        (f64x2.sub (f64x2.mul (local.get $h1) (local.get $vy)) (f64x2.mul (local.get $e) (local.get $y))))
      (local.set $gz
        (f64x2.sub (f64x2.mul (local.get $h1) (local.get $vz)) (f64x2.mul (local.get $e) (local.get $z))))
      (local.set $ax (f64x2.add (local.get $ax) (local.get $gx)))
      (local.set $ay (f64x2.add (local.get $ay) (local.get $gy)))
      (local.set $az (f64x2.add (local.get $az) (local.get $gz)))
      (v128.store offset=64 (local.get $p) (f64x2.sub (v128.load offset=64 (local.get $p)) (local.get $gx)))
      (v128.store offset=80 (local.get $p) (f64x2.sub (v128.load offset=80 (local.get $p)) (local.get $gy)))
      (v128.store offset=96 (local.get $p) (f64x2.sub (v128.load offset=96 (local.get $p)) (local.get $gz)))
      (br $row)))
  (v128.store offset=512 (local.get $ps) (local.get $ax))
  (v128.store offset=528 (local.get $ps) (local.get $ay))
  (v128.store offset=544 (local.get $ps) (local.get $az)))

;; ---------------------------------------------------------------------------------------------
;; the waves (whole5.rs, parts 5 and 8)

;; The sites stand in slots, a kind after a kind, the seats first; two slots next to each other are a lane pair. In
;; UWORKW5, with 2,160 lane pairs to a kind of word: a column's phase, 32 bytes a pair (the cosine, the sine) @0;
;; what the pairs gather, 48 bytes a pair (x, y, z) @0x11000; the dipoles @0x2B000; the bent seats' two sets @0x45000
;; and @0x4E000; the charges, 16 bytes a pair, @0x78000; the columns, 32 bytes each (l and u i32 @0 and @4, the first
;; v @8, the rows @12, kx and ky f64 @16 and @24), @0x81000; the rows' numbers in two lanes, 192 bytes a row,
;; @0x91000; the rows' sums, 128 bytes a row, @0x93000.
;; UPHASE5 has the multiples of the phases, 32 bytes a pair each: x's multiple p of all pairs from p 69,120, y's the
;; same from 2,211,840, and z's, the 32 multiples of a pair together, from 4,423,680.

;; $u_lone(x) -> f64: HOW MUCH OF A WAVE A CLOUD LEAVES, 105 j3(x) over the cube of x (whole5.rs, part 5).
;;   x: the wave's number times the cloud's radius. Result: 1.0 at 0. Reads and writes nothing.
;; Must not break: under 1.5 the sum from its last term, else the closed form.
(func $u_lone (param $x f64) (result f64)
  (local $y f64) (local $s f64) (local $sn v128) (local $cs v128) (local $i1 f64) (local $i2 f64)
  (if (f64.lt (local.get $x) (f64.const 1.5))
    (then
      (local.set $y (f64.mul (local.get $x) (local.get $x)))
      (local.set $s (f64.const 1.0))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 368.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 294.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 228.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 170.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 120.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 78.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 44.0)) (local.get $s))))
      (local.set $s (f64.sub (f64.const 1.0) (f64.mul (f64.div (local.get $y) (f64.const 18.0)) (local.get $s))))
      (return (local.get $s))))
  (call $u_turned (f64x2.splat (local.get $x)))
  (local.set $sn)
  (local.set $cs)
  (local.set $i1 (f64.div (f64.const 1.0) (local.get $x)))
  (local.set $i2 (f64.mul (local.get $i1) (local.get $i1)))
  (local.set $s
    (f64.sub
      (f64.mul
        (f64.mul (f64.sub (f64.mul (f64.const 15.0) (local.get $i2)) (f64.const 6.0)) (local.get $i1))
        (f64.mul (f64x2.extract_lane 0 (local.get $sn)) (local.get $i1)))
      (f64.mul
        (f64.sub (f64.mul (f64.const 15.0) (local.get $i2)) (f64.const 1.0))
        (f64.mul (f64x2.extract_lane 0 (local.get $cs)) (local.get $i1)))))
  (f64.mul (f64.mul (f64.mul (f64.const 105.0) (local.get $s)) (local.get $i1)) (local.get $i2)))

;; $u_rows(mx, mz): THE LIST OF THE WAVES, column by column: l from 0, u from -mx (0 where l is 0), v from 0 (1 where
;; l and u are 0) while the wave's number is not past kmax (whole5.rs, part 5, "Rows and columns").
;;   mx, mz: the most multiples across and along z, at most 31. No result. Reads UPASS5's box, WU5. Writes the
;;   columns, UWAVE5's kz, 2 G, kx and ky, the columns' count i32 @496 of UPASS5 and the waves' count @20 of WU5.
;;   Traps past 2,048 waves.
(func $u_rows (param $mx i32) (param $mz i32)
  (local $l i32) (local $count i32) (local $ps i32) (local $row i32) (local $col i32) (local $most f64)
  (local $u i32) (local $kx f64) (local $ky f64) (local $lone i32) (local $v i32) (local $kz f64) (local $k2 f64)
  (local $o i32)
  (local.set $ps (global.get $UPASS5))
  (local.set $row (global.get $UWAVE5))
  (local.set $col (i32.add (global.get $UWORKW5) (i32.const 528384)))
  ;; kmax
  (local.set $most (f64.mul (f64.load offset=48 (global.get $WU5)) (f64.load offset=48 (global.get $WU5))))
  (loop $across
    (local.set $u (select (i32.sub (i32.const 0) (local.get $mx)) (i32.const 0) (local.get $l)))
    (local.set $kx (f64.mul (f64.convert_i32_s (local.get $l)) (f64.load offset=480 (local.get $ps))))
    (loop $up
      (local.set $ky (f64.mul (f64.convert_i32_s (local.get $u)) (f64.load offset=480 (local.get $ps))))
      (local.set $lone (i32.eqz (i32.or (local.get $l) (local.get $u))))
      (local.set $v (local.get $lone))
      (i32.store offset=0 (local.get $col) (local.get $l))
      (i32.store offset=4 (local.get $col) (local.get $u))
      (i32.store offset=8 (local.get $col) (local.get $v))
      (i32.store offset=12 (local.get $col) (i32.const 0))
      (f64.store offset=16 (local.get $col) (local.get $kx))
      (f64.store offset=24 (local.get $col) (local.get $ky))
      ;; one pass: a wave of the column
      (block $done
        (loop $wave
          (br_if $done (i32.gt_u (local.get $v) (local.get $mz)))
          (local.set $kz (f64.mul (f64.convert_i32_s (local.get $v)) (f64.load offset=488 (local.get $ps))))
          (local.set $k2
            (f64.add
              (f64.add (f64.mul (local.get $kx) (local.get $kx)) (f64.mul (local.get $ky) (local.get $ky)))
              (f64.mul (local.get $kz) (local.get $kz))))
          (br_if $done (f64.gt (local.get $k2) (local.get $most)))
          (local.set $o (select (i32.const 1) (i32.const 2) (i32.or (i32.eqz (local.get $v)) (local.get $lone))))
          (local.set $count (i32.add (local.get $count) (local.get $o)))
          (if (i32.gt_u (local.get $count) (i32.const 2048))
            (then
              (unreachable)))
          (f64.store offset=0 (local.get $row) (local.get $kz))
          (f64.store offset=8 (local.get $row)
            (f64.mul (f64.const 2.0)
              (f64.mul
                (f64.mul
                  (f64.convert_i32_s (local.get $o))
                  (f64.div (f64.load offset=464 (local.get $ps)) (local.get $k2)))
                (call $u_lone (f64.mul (f64.sqrt (local.get $k2)) (f64.load offset=32 (global.get $WU5)))))))
          (f64.store offset=80 (local.get $row) (f64.const 0.0))
          (f64.store offset=88 (local.get $row) (f64.const 0.0))
          (f64.store offset=96 (local.get $row) (f64.const 0.0))
          (f64.store offset=104 (local.get $row) (f64.const 0.0))
          (f64.store offset=144 (local.get $row) (local.get $kx))
          (f64.store offset=152 (local.get $row) (local.get $ky))
          (i32.store offset=12 (local.get $col) (i32.add (i32.load offset=12 (local.get $col)) (i32.const 1)))
          (local.set $row (i32.add (local.get $row) (i32.const 160)))
          (local.set $v (i32.add (local.get $v) (i32.const 1)))
          (br $wave)))
      ;; a column with no wave is not kept
      (local.set $col
        (i32.add (local.get $col)
          (i32.shl (i32.ne (i32.load offset=12 (local.get $col)) (i32.const 0)) (i32.const 5))))
      (local.set $u (i32.add (local.get $u) (i32.const 1)))
      (br_if $up (i32.le_s (local.get $u) (local.get $mx))))
    (local.set $l (i32.add (local.get $l) (i32.const 1)))
    (br_if $across (i32.le_u (local.get $l) (local.get $mx))))
  ;; columns
  (i32.store offset=496 (local.get $ps)
    (i32.shr_u (i32.sub (local.get $col) (i32.add (global.get $UWORKW5) (i32.const 528384))) (i32.const 5)))
  (i32.store offset=20 (global.get $WU5) (local.get $count)))  ;; waves

;; $u_multiples(n, mx, mz): THE PHASES. Every site's cosine and sine along x, y and z, and their multiples
;; (whole5.rs, part 5, "Phases").
;;   n: n5. mx, mz: as $u_rows. No result. Reads USITE5, UPASS5's box and pairs. Writes UPHASE5.
(func $u_multiples (param $n i32) (param $mx i32) (param $mz i32)
  (local $a i32) (local $lp i32) (local $ps i32) (local $bx v128) (local $bz v128) (local $half i32)
  (local $s i32) (local $k i32) (local $at i32)
  (local.set $ps (global.get $UPASS5))
  (local.set $bx (v128.load64_splat offset=480 (local.get $ps)))
  (local.set $bz (v128.load64_splat offset=488 (local.get $ps)))
  (local.set $half (i32.load offset=504 (local.get $ps)))
  (loop $kind
    (local.set $s (i32.add (global.get $USITE5) (i32.shl (local.get $a) (i32.const 5))))
    (local.set $k (i32.const 0))
    (loop $two_
      (local.set $at (i32.add (global.get $UPHASE5) (i32.shl (local.get $lp) (i32.const 5))))
      (call $u_powers (local.get $at) (i32.const 69120)
        (f64x2.mul (local.get $bx)
          (v128.load64_lane offset=0 1
            (i32.add (local.get $s) (i32.const 96))
            (v128.load64_zero offset=0 (local.get $s))))
        (local.get $mx))
      (call $u_powers
        (i32.add (local.get $at) (i32.const 2211840))
        (i32.const 69120)
        (f64x2.mul (local.get $bx)
          (v128.load64_lane offset=8 1
            (i32.add (local.get $s) (i32.const 96))
            (v128.load64_zero offset=8 (local.get $s))))
        (local.get $mx))
      (call $u_powers
        (i32.add (global.get $UPHASE5) (i32.add (i32.const 4423680) (i32.shl (local.get $lp) (i32.const 10))))
        (i32.const 32)
        (f64x2.mul (local.get $bz)
          (v128.load64_lane offset=16 1
            (i32.add (local.get $s) (i32.const 96))
            (v128.load64_zero offset=16 (local.get $s))))
        (local.get $mz))
      (local.set $s (i32.add (local.get $s) (i32.const 192)))
      (local.set $lp (i32.add (local.get $lp) (i32.const 1)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $two_ (i32.lt_u (local.get $k) (local.get $half))))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $kind (i32.lt_u (local.get $a) (i32.const 3)))))

;; $u_powers(to, step, x, m): the cosine and the sine of 0, x, 2 x to m x at to, a step apart, each from the one
;; before. No result.
(func $u_powers (param $to i32) (param $step i32) (param $x v128) (param $m i32)
  (local $p i32) (local $s1 v128) (local $c1 v128) (local $c v128) (local $s v128) (local $t v128)
  (call $u_turned (local.get $x))
  (local.set $s1)
  (local.set $c1)
  (local.set $c (f64x2.splat (f64.const 1.0)))
  (local.set $s (f64x2.splat (f64.const 0.0)))
  (loop $power
    (v128.store offset=0 (local.get $to) (local.get $c))
    (v128.store offset=16 (local.get $to) (local.get $s))
    (local.set $to (i32.add (local.get $to) (local.get $step)))
    (local.set $t
      (f64x2.sub (f64x2.mul (local.get $c) (local.get $c1)) (f64x2.mul (local.get $s) (local.get $s1))))
    (local.set $s
      (f64x2.add (f64x2.mul (local.get $s) (local.get $c1)) (f64x2.mul (local.get $c) (local.get $s1))))
    (local.set $c (local.get $t))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br_if $power (i32.le_u (local.get $p) (local.get $m)))))

;; $u_phase(col, m): A COLUMN'S PHASE on the first m lane pairs, the multiple l along x times the multiple u along y,
;; into UWORKW5 @0. No result.
(func $u_phase (param $col i32) (param $m i32)
  (local $py i32) (local $sign v128) (local $u i32) (local $px i32) (local $to i32) (local $end i32)
  (local $cx v128) (local $sx v128) (local $cy v128) (local $sy v128)
  (local.set $u (i32.load offset=4 (local.get $col)))
  (local.set $px (i32.add (global.get $UPHASE5) (i32.mul (i32.load offset=0 (local.get $col)) (i32.const 69120))))
  (local.set $py
    (i32.add
      (i32.add (global.get $UPHASE5) (i32.const 2211840))
      (i32.mul
        (select (i32.sub (i32.const 0) (local.get $u)) (local.get $u) (i32.lt_s (local.get $u) (i32.const 0)))
        (i32.const 69120))))
  (local.set $sign
    (f64x2.splat (select (f64.const -1.0) (f64.const 1.0) (i32.lt_s (local.get $u) (i32.const 0)))))
  (local.set $to (global.get $UWORKW5))
  (local.set $end (i32.add (local.get $to) (i32.shl (local.get $m) (i32.const 5))))
  (loop $two_
    (local.set $cx (v128.load offset=0 (local.get $px)))
    (local.set $sx (v128.load offset=16 (local.get $px)))
    (local.set $cy (v128.load offset=0 (local.get $py)))
    (local.set $sy (f64x2.mul (local.get $sign) (v128.load offset=16 (local.get $py))))
    (v128.store offset=0 (local.get $to)
      (f64x2.sub (f64x2.mul (local.get $cx) (local.get $cy)) (f64x2.mul (local.get $sx) (local.get $sy))))
    (v128.store offset=16 (local.get $to)
      (f64x2.add (f64x2.mul (local.get $sx) (local.get $cy)) (f64x2.mul (local.get $cx) (local.get $sy))))
    (local.set $px (i32.add (local.get $px) (i32.const 32)))
    (local.set $py (i32.add (local.get $py) (i32.const 32)))
    (local.set $to (i32.add (local.get $to) (i32.const 32)))
    (br_if $two_ (i32.lt_u (local.get $to) (local.get $end)))))

;; $u_sum_charges(col, row, m): THE CHARGES' FOUR SUMS of each wave of a column (whole5.rs, part 5, "The four sums of
;;   a row"). col: the column. row: its first wave. m: the lane pairs. No result. Writes the sums @16 of the rows.
;; Must not break: the pairs rise, and the lanes' sum comes at the end.
(func $u_sum_charges (param $col i32) (param $row i32) (param $m i32)
  (local $k i32) (local $first i32) (local $last i32) (local $ph i32) (local $q i32) (local $z i32)
  (local $a v128) (local $b v128) (local $t i32) (local $s i32) (local $c v128) (local $d v128)
  (local.set $first (i32.add (global.get $UWORKW5) (i32.const 602112)))
  (local.set $last (i32.add (local.get $first) (i32.shl (i32.load offset=12 (local.get $col)) (i32.const 7))))
  (call $u_zero (local.get $first) (i32.sub (local.get $last) (local.get $first)))
  (local.set $ph (global.get $UWORKW5))
  (local.set $q (i32.add (global.get $UWORKW5) (i32.const 491520)))
  (local.set $z
    (i32.add (global.get $UPHASE5)
      (i32.add (i32.const 4423680) (i32.shl (i32.load offset=8 (local.get $col)) (i32.const 5)))))
  (loop $two_
    (local.set $a (f64x2.mul (v128.load offset=0 (local.get $q)) (v128.load offset=0 (local.get $ph))))
    (local.set $b (f64x2.mul (v128.load offset=0 (local.get $q)) (v128.load offset=16 (local.get $ph))))
    (local.set $t (local.get $z))
    (local.set $s (local.get $first))
    (loop $wave
      (local.set $c (v128.load offset=0 (local.get $t)))
      (local.set $d (v128.load offset=16 (local.get $t)))
      (v128.store offset=0 (local.get $s)
        (f64x2.add (v128.load offset=0 (local.get $s)) (f64x2.mul (local.get $a) (local.get $c))))
      (v128.store offset=16 (local.get $s)
        (f64x2.add (v128.load offset=16 (local.get $s)) (f64x2.mul (local.get $b) (local.get $d))))
      (v128.store offset=32 (local.get $s)
        (f64x2.add (v128.load offset=32 (local.get $s)) (f64x2.mul (local.get $b) (local.get $c))))
      (v128.store offset=48 (local.get $s)
        (f64x2.add (v128.load offset=48 (local.get $s)) (f64x2.mul (local.get $a) (local.get $d))))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (local.set $s (i32.add (local.get $s) (i32.const 128)))
      (br_if $wave (i32.lt_u (local.get $s) (local.get $last))))
    (local.set $ph (i32.add (local.get $ph) (i32.const 32)))
    (local.set $q (i32.add (local.get $q) (i32.const 16)))
    (local.set $z (i32.add (local.get $z) (i32.const 1024)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $two_ (i32.lt_u (local.get $k) (local.get $m))))
  (local.set $s (local.get $first))
  (loop $sums
    (f64.store offset=16 (local.get $row)
      (f64.add (f64.load offset=0 (local.get $s)) (f64.load offset=8 (local.get $s))))
    (f64.store offset=24 (local.get $row)
      (f64.add (f64.load offset=16 (local.get $s)) (f64.load offset=24 (local.get $s))))
    (f64.store offset=32 (local.get $row)
      (f64.add (f64.load offset=32 (local.get $s)) (f64.load offset=40 (local.get $s))))
    (f64.store offset=40 (local.get $row)
      (f64.add (f64.load offset=48 (local.get $s)) (f64.load offset=56 (local.get $s))))
    (local.set $s (i32.add (local.get $s) (i32.const 128)))
    (local.set $row (i32.add (local.get $row) (i32.const 160)))
    (br_if $sums (i32.lt_u (local.get $s) (local.get $last)))))

;; $u_sum_dipoles(col, row, m, d, off): the same of dipoles, eight sums a wave made four.
;;   d: the dipoles, 48 bytes a lane pair. off: where the four go in a row. The rest as $u_sum_charges.
(func $u_sum_dipoles (param $col i32) (param $row i32) (param $m i32) (param $d i32) (param $off i32)
  (local $k i32) (local $first i32) (local $last i32) (local $kx v128) (local $ky v128) (local $ph i32)
  (local $z i32) (local $a v128) (local $p1 v128) (local $p2 v128) (local $p3 v128) (local $p4 v128)
  (local $t i32) (local $s i32) (local $c v128) (local $e v128) (local $kz f64) (local $to i32)
  (local.set $first (i32.add (global.get $UWORKW5) (i32.const 602112)))
  (local.set $last (i32.add (local.get $first) (i32.shl (i32.load offset=12 (local.get $col)) (i32.const 7))))
  (call $u_zero (local.get $first) (i32.sub (local.get $last) (local.get $first)))
  (local.set $kx (v128.load64_splat offset=16 (local.get $col)))
  (local.set $ky (v128.load64_splat offset=24 (local.get $col)))
  (local.set $ph (global.get $UWORKW5))
  (local.set $z
    (i32.add (global.get $UPHASE5)
      (i32.add (i32.const 4423680) (i32.shl (i32.load offset=8 (local.get $col)) (i32.const 5)))))
  (loop $two_
    (local.set $a
      (f64x2.add
        (f64x2.mul (local.get $kx) (v128.load offset=0 (local.get $d)))
        (f64x2.mul (local.get $ky) (v128.load offset=16 (local.get $d)))))
    (local.set $p1 (f64x2.mul (local.get $a) (v128.load offset=0 (local.get $ph))))
    (local.set $p2 (f64x2.mul (local.get $a) (v128.load offset=16 (local.get $ph))))
    (local.set $p3 (f64x2.mul (v128.load offset=32 (local.get $d)) (v128.load offset=0 (local.get $ph))))
    (local.set $p4 (f64x2.mul (v128.load offset=32 (local.get $d)) (v128.load offset=16 (local.get $ph))))
    (local.set $t (local.get $z))
    (local.set $s (local.get $first))
    (loop $wave
      (local.set $c (v128.load offset=0 (local.get $t)))
      (local.set $e (v128.load offset=16 (local.get $t)))
      (v128.store offset=0 (local.get $s)
        (f64x2.add (v128.load offset=0 (local.get $s)) (f64x2.mul (local.get $p2) (local.get $c))))
      (v128.store offset=16 (local.get $s)
        (f64x2.add (v128.load offset=16 (local.get $s)) (f64x2.mul (local.get $p3) (local.get $e))))
      (v128.store offset=32 (local.get $s)
        (f64x2.add (v128.load offset=32 (local.get $s)) (f64x2.mul (local.get $p1) (local.get $e))))
      (v128.store offset=48 (local.get $s)
        (f64x2.add (v128.load offset=48 (local.get $s)) (f64x2.mul (local.get $p4) (local.get $c))))
      (v128.store offset=64 (local.get $s)
        (f64x2.add (v128.load offset=64 (local.get $s)) (f64x2.mul (local.get $p1) (local.get $c))))
      (v128.store offset=80 (local.get $s)
        (f64x2.add (v128.load offset=80 (local.get $s)) (f64x2.mul (local.get $p4) (local.get $e))))
      (v128.store offset=96 (local.get $s)
        (f64x2.add (v128.load offset=96 (local.get $s)) (f64x2.mul (local.get $p2) (local.get $e))))
      (v128.store offset=112 (local.get $s)
        (f64x2.add (v128.load offset=112 (local.get $s)) (f64x2.mul (local.get $p3) (local.get $c))))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (local.set $s (i32.add (local.get $s) (i32.const 128)))
      (br_if $wave (i32.lt_u (local.get $s) (local.get $last))))
    (local.set $ph (i32.add (local.get $ph) (i32.const 32)))
    (local.set $d (i32.add (local.get $d) (i32.const 48)))
    (local.set $z (i32.add (local.get $z) (i32.const 1024)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $two_ (i32.lt_u (local.get $k) (local.get $m))))
  (local.set $s (local.get $first))
  (loop $sums
    (local.set $kz (f64.load offset=0 (local.get $row)))
    (local.set $to (i32.add (local.get $row) (local.get $off)))
    (f64.store offset=0 (local.get $to)
      (f64.neg
        (f64.add
          (f64.add (f64.load offset=0 (local.get $s)) (f64.load offset=8 (local.get $s)))
          (f64.mul (local.get $kz)
            (f64.add (f64.load offset=16 (local.get $s)) (f64.load offset=24 (local.get $s)))))))
    (f64.store offset=8 (local.get $to)
      (f64.add
        (f64.add (f64.load offset=32 (local.get $s)) (f64.load offset=40 (local.get $s)))
        (f64.mul (local.get $kz)
          (f64.add (f64.load offset=48 (local.get $s)) (f64.load offset=56 (local.get $s))))))
    (f64.store offset=16 (local.get $to)
      (f64.sub
        (f64.add (f64.load offset=64 (local.get $s)) (f64.load offset=72 (local.get $s)))
        (f64.mul (local.get $kz)
          (f64.add (f64.load offset=80 (local.get $s)) (f64.load offset=88 (local.get $s))))))
    (f64.store offset=24 (local.get $to)
      (f64.sub
        (f64.mul (local.get $kz)
          (f64.add (f64.load offset=112 (local.get $s)) (f64.load offset=120 (local.get $s))))
        (f64.add (f64.load offset=96 (local.get $s)) (f64.load offset=104 (local.get $s)))))
    (local.set $s (i32.add (local.get $s) (i32.const 128)))
    (local.set $row (i32.add (local.get $row) (i32.const 160)))
    (br_if $sums (i32.lt_u (local.get $s) (local.get $last)))))

;; $u_ready(col, row, off, more): the rows' numbers in two lanes for the two functions after it: a, c and e, the four
;; sums at off (and, where more is not 0, with those at more added) times 2 G, that times kz, and that times kz again.
;;   Result: past the last row's numbers, in UWORKW5 @0x91000.
(func $u_ready (param $col i32) (param $row i32) (param $off i32) (param $more i32) (result i32)
  (local $to i32) (local $end i32) (local $g v128) (local $kz v128) (local $a0 v128) (local $a2 v128)
  (local $h v128) (local $e v128)
  (local.set $to (i32.add (global.get $UWORKW5) (i32.const 593920)))
  (local.set $end (i32.add (local.get $to) (i32.mul (i32.load offset=12 (local.get $col)) (i32.const 192))))
  (loop $wave
    (local.set $g (v128.load64_splat offset=8 (local.get $row)))
    (local.set $kz (v128.load64_splat offset=0 (local.get $row)))
    (local.set $a0 (v128.load offset=0 (i32.add (local.get $row) (local.get $off))))
    (local.set $a2 (v128.load offset=16 (i32.add (local.get $row) (local.get $off))))
    (if (local.get $more)
      (then
        (local.set $a0
          (f64x2.add (local.get $a0) (v128.load offset=0 (i32.add (local.get $row) (local.get $more)))))
        (local.set $a2
          (f64x2.add (local.get $a2) (v128.load offset=16 (i32.add (local.get $row) (local.get $more)))))))
    (local.set $h (f64x2.mul (local.get $g) (local.get $kz)))
    (local.set $e (f64x2.mul (local.get $h) (local.get $kz)))
    (v128.store offset=0 (local.get $to)
      (f64x2.mul (local.get $g)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a0))))
    (v128.store offset=16 (local.get $to)
      (f64x2.mul (local.get $g)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a0))))
    (v128.store offset=32 (local.get $to)
      (f64x2.mul (local.get $g)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a2) (local.get $a2))))
    (v128.store offset=48 (local.get $to)
      (f64x2.mul (local.get $g)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a2) (local.get $a2))))
    (v128.store offset=64 (local.get $to)
      (f64x2.mul (local.get $h)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a0))))
    (v128.store offset=80 (local.get $to)
      (f64x2.mul (local.get $h)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a0))))
    (v128.store offset=96 (local.get $to)
      (f64x2.mul (local.get $h)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a2) (local.get $a2))))
    (v128.store offset=112 (local.get $to)
      (f64x2.mul (local.get $h)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a2) (local.get $a2))))
    (v128.store offset=128 (local.get $to)
      (f64x2.mul (local.get $e)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a0))))
    (v128.store offset=144 (local.get $to)
      (f64x2.mul (local.get $e)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a0))))
    (v128.store offset=160 (local.get $to)
      (f64x2.mul (local.get $e)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a2) (local.get $a2))))
    (v128.store offset=176 (local.get $to)
      (f64x2.mul (local.get $e)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a2) (local.get $a2))))
    (local.set $row (i32.add (local.get $row) (i32.const 160)))
    (local.set $to (i32.add (local.get $to) (i32.const 192)))
    (br_if $wave (i32.lt_u (local.get $to) (local.get $end))))
  (local.get $end))

;; $u_waved(col, row, off, m, by): THE FIELD OF FOUR SUMS at the first m lane pairs, a column's waves (whole5.rs,
;;   part 5). by: 1 where what a pair gathers is the charge times the field. No result. Adds to UWORKW5 @0x11000.
;; Must not break: the waves of a column rise, then the column adds once.
(func $u_waved (param $col i32) (param $row i32) (param $off i32) (param $m i32) (param $by i32)
  (local $k i32) (local $last i32) (local $first i32) (local $kx v128) (local $ky v128) (local $ph i32)
  (local $to i32) (local $q i32) (local $z i32) (local $p v128) (local $r v128) (local $mm v128) (local $nn v128)
  (local $t i32) (local $s i32) (local $c v128) (local $d v128) (local $h v128) (local $x v128) (local $y v128)
  (local.set $last (call $u_ready (local.get $col) (local.get $row) (local.get $off) (i32.const 0)))
  (local.set $first (i32.add (global.get $UWORKW5) (i32.const 593920)))
  (local.set $kx (v128.load64_splat offset=16 (local.get $col)))
  (local.set $ky (v128.load64_splat offset=24 (local.get $col)))
  (local.set $ph (global.get $UWORKW5))
  (local.set $to (i32.add (global.get $UWORKW5) (i32.const 69632)))
  (local.set $q (i32.add (global.get $UWORKW5) (i32.const 491520)))
  (local.set $z
    (i32.add (global.get $UPHASE5)
      (i32.add (i32.const 4423680) (i32.shl (i32.load offset=8 (local.get $col)) (i32.const 5)))))
  (loop $two_
    (local.set $p (f64x2.splat (f64.const 0.0)))
    (local.set $r (f64x2.splat (f64.const 0.0)))
    (local.set $mm (f64x2.splat (f64.const 0.0)))
    (local.set $nn (f64x2.splat (f64.const 0.0)))
    (local.set $t (local.get $z))
    (local.set $s (local.get $first))
    (loop $wave
      (local.set $c (v128.load offset=0 (local.get $t)))
      (local.set $d (v128.load offset=16 (local.get $t)))
      (local.set $p
        (f64x2.add (local.get $p)
          (f64x2.add
            (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $s)))
            (f64x2.mul (local.get $d) (v128.load offset=48 (local.get $s))))))
      (local.set $r
        (f64x2.add (local.get $r)
          (f64x2.add
            (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $s)))
            (f64x2.mul (local.get $d) (v128.load offset=16 (local.get $s))))))
      (local.set $mm
        (f64x2.add (local.get $mm)
          (f64x2.sub
            (f64x2.mul (local.get $d) (v128.load offset=96 (local.get $s)))
            (f64x2.mul (local.get $c) (v128.load offset=80 (local.get $s))))))
      (local.set $nn
        (f64x2.add (local.get $nn)
          (f64x2.sub
            (f64x2.mul (local.get $d) (v128.load offset=64 (local.get $s)))
            (f64x2.mul (local.get $c) (v128.load offset=112 (local.get $s))))))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (local.set $s (i32.add (local.get $s) (i32.const 192)))
      (br_if $wave (i32.lt_u (local.get $s) (local.get $last))))
    (local.set $c (v128.load offset=0 (local.get $ph)))
    (local.set $d (v128.load offset=16 (local.get $ph)))
    (local.set $h (f64x2.sub (f64x2.mul (local.get $d) (local.get $p)) (f64x2.mul (local.get $c) (local.get $r))))
    (local.set $x (f64x2.mul (local.get $kx) (local.get $h)))
    (local.set $y (f64x2.mul (local.get $ky) (local.get $h)))
    (local.set $h
      (f64x2.add (f64x2.mul (local.get $d) (local.get $mm)) (f64x2.mul (local.get $c) (local.get $nn))))
    (if (local.get $by)
      (then
        (local.set $x (f64x2.mul (v128.load offset=0 (local.get $q)) (local.get $x)))
        (local.set $y (f64x2.mul (v128.load offset=0 (local.get $q)) (local.get $y)))
        (local.set $h (f64x2.mul (v128.load offset=0 (local.get $q)) (local.get $h)))))
    (v128.store offset=0 (local.get $to) (f64x2.add (v128.load offset=0 (local.get $to)) (local.get $x)))
    (v128.store offset=16 (local.get $to) (f64x2.add (v128.load offset=16 (local.get $to)) (local.get $y)))
    (v128.store offset=32 (local.get $to) (f64x2.add (v128.load offset=32 (local.get $to)) (local.get $h)))
    (local.set $ph (i32.add (local.get $ph) (i32.const 32)))
    (local.set $to (i32.add (local.get $to) (i32.const 48)))
    (local.set $q (i32.add (local.get $q) (i32.const 16)))
    (local.set $z (i32.add (local.get $z) (i32.const 1024)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $two_ (i32.lt_u (local.get $k) (local.get $m)))))

;; $u_pressed(col, row, off, more, m, d): THE PUSH OF FOUR SUMS ON DIPOLES at the first m lane pairs, a column's
;;   waves. off, more: as $u_ready. d: the dipoles, 48 bytes a pair. No result. Adds to UWORKW5 @0x11000.
(func $u_pressed (param $col i32) (param $row i32) (param $off i32) (param $more i32) (param $m i32)
  (param $d0 i32)
  (local $j i32) (local $last i32) (local $first i32) (local $kx v128) (local $ky v128) (local $ph i32)
  (local $to i32) (local $z i32) (local $p v128) (local $r v128) (local $mm v128) (local $nn v128)
  (local $pp v128) (local $rr v128) (local $t i32) (local $s i32) (local $c v128) (local $d v128) (local $a v128)
  (local $g v128) (local $h v128) (local $k v128) (local $e v128)
  (local.set $last (call $u_ready (local.get $col) (local.get $row) (local.get $off) (local.get $more)))
  (local.set $first (i32.add (global.get $UWORKW5) (i32.const 593920)))
  (local.set $kx (v128.load64_splat offset=16 (local.get $col)))
  (local.set $ky (v128.load64_splat offset=24 (local.get $col)))
  (local.set $ph (global.get $UWORKW5))
  (local.set $to (i32.add (global.get $UWORKW5) (i32.const 69632)))
  (local.set $z
    (i32.add (global.get $UPHASE5)
      (i32.add (i32.const 4423680) (i32.shl (i32.load offset=8 (local.get $col)) (i32.const 5)))))
  (loop $two_
    (local.set $p (f64x2.splat (f64.const 0.0)))
    (local.set $r (f64x2.splat (f64.const 0.0)))
    (local.set $mm (f64x2.splat (f64.const 0.0)))
    (local.set $nn (f64x2.splat (f64.const 0.0)))
    (local.set $pp (f64x2.splat (f64.const 0.0)))
    (local.set $rr (f64x2.splat (f64.const 0.0)))
    (local.set $t (local.get $z))
    (local.set $s (local.get $first))
    (loop $wave
      (local.set $c (v128.load offset=0 (local.get $t)))
      (local.set $d (v128.load offset=16 (local.get $t)))
      (local.set $p
        (f64x2.add (local.get $p)
          (f64x2.add
            (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $s)))
            (f64x2.mul (local.get $d) (v128.load offset=48 (local.get $s))))))
      (local.set $r
        (f64x2.add (local.get $r)
          (f64x2.add
            (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $s)))
            (f64x2.mul (local.get $d) (v128.load offset=16 (local.get $s))))))
      (local.set $mm
        (f64x2.add (local.get $mm)
          (f64x2.sub
            (f64x2.mul (local.get $d) (v128.load offset=96 (local.get $s)))
            (f64x2.mul (local.get $c) (v128.load offset=80 (local.get $s))))))
      (local.set $nn
        (f64x2.add (local.get $nn)
          (f64x2.sub
            (f64x2.mul (local.get $d) (v128.load offset=64 (local.get $s)))
            (f64x2.mul (local.get $c) (v128.load offset=112 (local.get $s))))))
      (local.set $pp
        (f64x2.add (local.get $pp)
          (f64x2.add
            (f64x2.mul (local.get $c) (v128.load offset=128 (local.get $s)))
            (f64x2.mul (local.get $d) (v128.load offset=176 (local.get $s))))))
      (local.set $rr
        (f64x2.add (local.get $rr)
          (f64x2.add
            (f64x2.mul (local.get $c) (v128.load offset=160 (local.get $s)))
            (f64x2.mul (local.get $d) (v128.load offset=144 (local.get $s))))))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (local.set $s (i32.add (local.get $s) (i32.const 192)))
      (br_if $wave (i32.lt_u (local.get $s) (local.get $last))))
    (local.set $c (v128.load offset=0 (local.get $ph)))
    (local.set $d (v128.load offset=16 (local.get $ph)))
    (local.set $a
      (f64x2.add
        (f64x2.mul (local.get $kx) (v128.load offset=0 (local.get $d0)))
        (f64x2.mul (local.get $ky) (v128.load offset=16 (local.get $d0)))))
    (local.set $g (v128.load offset=32 (local.get $d0)))
    (local.set $h (f64x2.add (f64x2.mul (local.get $c) (local.get $p)) (f64x2.mul (local.get $d) (local.get $r))))
    (local.set $k
      (f64x2.sub (f64x2.mul (local.get $c) (local.get $mm)) (f64x2.mul (local.get $d) (local.get $nn))))
    (local.set $e (f64x2.add (f64x2.mul (local.get $a) (local.get $h)) (f64x2.mul (local.get $g) (local.get $k))))
    (v128.store offset=0 (local.get $to)
      (f64x2.add (v128.load offset=0 (local.get $to)) (f64x2.mul (local.get $kx) (local.get $e))))
    (v128.store offset=16 (local.get $to)
      (f64x2.add (v128.load offset=16 (local.get $to)) (f64x2.mul (local.get $ky) (local.get $e))))
    (v128.store offset=32 (local.get $to)
      (f64x2.add
        (v128.load offset=32 (local.get $to))
        (f64x2.add
          (f64x2.mul (local.get $a) (local.get $k))
          (f64x2.mul (local.get $g)
            (f64x2.add (f64x2.mul (local.get $c) (local.get $pp)) (f64x2.mul (local.get $d) (local.get $rr)))))))
    (local.set $ph (i32.add (local.get $ph) (i32.const 32)))
    (local.set $to (i32.add (local.get $to) (i32.const 48)))
    (local.set $d0 (i32.add (local.get $d0) (i32.const 48)))
    (local.set $z (i32.add (local.get $z) (i32.const 1024)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $two_ (i32.lt_u (local.get $j) (local.get $m)))))

;; $u_lanes(n, from, step, to): a site's x, y, z of every molecule, from from a step apart, into lane pairs of 48
;; bytes at to, 0.0 in the slot past an odd n. Result: past the last pair.
(func $u_lanes (param $n i32) (param $a i32) (param $step i32) (param $to i32) (result i32)
  (local $i0 i32) (local $b i32)
  (loop $two_
    (local.set $b (i32.add (local.get $a) (local.get $step)))
    (if (i32.eq (i32.add (local.get $i0) (i32.const 1)) (local.get $n))
      (then
        (local.set $b (i32.add (global.get $UPASS5) (i32.const 640)))))
    (v128.store offset=0 (local.get $to)
      (v128.load64_lane offset=0 1 (local.get $b) (v128.load64_zero offset=0 (local.get $a))))
    (v128.store offset=16 (local.get $to)
      (v128.load64_lane offset=8 1 (local.get $b) (v128.load64_zero offset=8 (local.get $a))))
    (v128.store offset=32 (local.get $to)
      (v128.load64_lane offset=16 1 (local.get $b) (v128.load64_zero offset=16 (local.get $a))))
    (local.set $a (i32.add (local.get $a) (i32.shl (local.get $step) (i32.const 1))))
    (local.set $to (i32.add (local.get $to) (i32.const 48)))
    (local.set $i0 (i32.add (local.get $i0) (i32.const 2)))
    (br_if $two_ (i32.lt_u (local.get $i0) (local.get $n))))
  (local.get $to))

;; $u_waves(n) -> f64: THE CHARGES' WAVES (WHOLE.md B4; whole5.rs, part 5): the box, the waves, the phases, the sums,
;; their field at every charge, and a molecule's own clouds taken off.
;;   n: n5. Result: the waves' energy, hartree; 0.0 and nothing done out of k_column's scene, with bit 4,096 or with
;;   kmax 0.0. Reads USITE5, UAXIS5, WU5, scene5. Writes UPASS5's box, UPHASE5, UWAVE5, UWORKW5, the height and the
;;   box of WU5. Adds to UFW5. Traps with more than 31 multiples.
;; Must not break: the energy row by row, the sheets' part after it, the own part last.
(func $u_waves (param $n i32) (result f64)
  (local $e f64) (local $ps i32) (local $top f64) (local $low f64) (local $s i32) (local $end i32) (local $z f64)
  (local $side f64) (local $high f64) (local $vol f64) (local $x f64) (local $mx i32) (local $mz i32)
  (local $half i32) (local $m i32) (local $k i32) (local $q v128) (local $to i32) (local $row i32)
  (local $col i32) (local $q0 f64) (local $q1 f64) (local $arm f64) (local $up f64) (local $a f64) (local $b f64)
  (local $sq f64) (local $hh f64) (local $c1 f64) (local $ox f64) (local $oz f64) (local $own f64)
  (local $pull f64) (local $at i32) (local $ax i32) (local $fw i32) (local $vx v128) (local $vz v128)
  (local $xz f64) (local $zz f64)
  (local.set $ps (global.get $UPASS5))
  (if
      (i32.or
        (i32.or
          (i32.ne (i32.load offset=644 (global.get $HEAD0)) (i32.const 7))
          (i32.and (i32.load offset=16 (global.get $WU5)) (i32.const 4096)))
        (f64.le (f64.load offset=48 (global.get $WU5)) (f64.const 0.0)))
    (then
      (return (f64.const 0.0))))
  ;; the box: the seats' span along z, and the height that it takes
  (local.set $top (f64.neg (f64.const inf)))
  (local.set $low (f64.const inf))
  (local.set $s (global.get $USITE5))
  (local.set $end (i32.add (local.get $s) (i32.mul (local.get $n) (i32.const 96))))
  (loop $seat
    (local.set $z (f64.load offset=16 (local.get $s)))
    (local.set $top (f64.max (local.get $top) (local.get $z)))
    (local.set $low (f64.min (local.get $low) (local.get $z)))
    (local.set $s (i32.add (local.get $s) (i32.const 96)))
    (br_if $seat (i32.lt_u (local.get $s) (local.get $end))))
  (local.set $side (f64.load offset=416 (local.get $ps)))
  (local.set $high
    (f64.mul (local.get $side)
      (f64.add (f64.const 1.25)
        (f64.div
          (f64.ceil
            (f64.div (f64.mul (f64.const 4.0) (f64.sub (local.get $top) (local.get $low))) (local.get $side)))
          (f64.const 4.0)))))
  (local.set $vol (f64.mul (f64.mul (local.get $side) (local.get $side)) (local.get $high)))
  (f64.store offset=448 (local.get $ps) (local.get $high))
  (f64.store offset=456 (local.get $ps) (local.get $vol))
  (f64.store offset=464 (local.get $ps) (f64.div (f64.const 0x1.921fb54442d18p+3) (local.get $vol)))
  (f64.store offset=472 (local.get $ps) (f64.div (f64.const 0x1.921fb54442d18p+2) (local.get $vol)))
  (f64.store offset=480 (local.get $ps) (f64.div (f64.const 0x1.921fb54442d18p+2) (local.get $side)))
  (f64.store offset=488 (local.get $ps) (f64.div (f64.const 0x1.921fb54442d18p+2) (local.get $high)))
  (f64.store offset=192 (global.get $WU5) (local.get $high))  ;; the height
  (f64.store offset=200 (global.get $WU5) (local.get $side))  ;; the box
  (local.set $x (f64.div (f64.load offset=48 (global.get $WU5)) (f64.load offset=480 (local.get $ps))))  ;; kmax
  (local.set $z (f64.div (f64.load offset=48 (global.get $WU5)) (f64.load offset=488 (local.get $ps))))  ;; kmax
  (if (i32.or (f64.ge (local.get $x) (f64.const 32.0)) (f64.ge (local.get $z) (f64.const 32.0)))
    (then
      (unreachable)))
  (local.set $mx (i32.trunc_f64_s (local.get $x)))
  (local.set $mz (i32.trunc_f64_s (local.get $z)))
  (local.set $half (i32.shr_u (i32.add (local.get $n) (i32.const 1)) (i32.const 1)))
  (local.set $m (i32.mul (local.get $half) (i32.const 3)))
  (i32.store offset=500 (local.get $ps) (local.get $m))
  (i32.store offset=504 (local.get $ps) (local.get $half))
  (call $u_blank (local.get $n))
  (call $u_rows (local.get $mx) (local.get $mz))
  (call $u_multiples (local.get $n) (local.get $mx) (local.get $mz))
  ;; the charges in their lanes, 0.0 in the slot past an odd n
  (local.set $s (i32.add (global.get $UWORKW5) (i32.const 491520)))
  (local.set $k (i32.const 0))
  (loop $charge
    (local.set $q
      (select
        (v128.load offset=384 (local.get $ps))
        (v128.load offset=400 (local.get $ps))
        (i32.lt_u (local.get $k) (local.get $half))))
    (if
        (i32.and
          (i32.and (local.get $n) (i32.const 1))
          (i32.eq (i32.rem_u (i32.add (local.get $k) (i32.const 1)) (local.get $half)) (i32.const 0)))
      (then
        (local.set $q
          (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q) (f64x2.splat (f64.const 0.0))))))
    (v128.store offset=0 (i32.add (local.get $s) (i32.shl (local.get $k) (i32.const 4))) (local.get $q))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $charge (i32.lt_u (local.get $k) (local.get $m))))
  (local.set $to (i32.add (global.get $UWORKW5) (i32.const 69632)))
  (call $u_zero (local.get $to) (i32.mul (local.get $m) (i32.const 48)))
  ;; one pass: a column, its phase, the charges' sums, their energy and their field
  (local.set $row (global.get $UWAVE5))
  (local.set $col (i32.add (global.get $UWORKW5) (i32.const 528384)))
  (local.set $end (i32.add (local.get $col) (i32.shl (i32.load offset=496 (local.get $ps)) (i32.const 5))))
  (block $done
    (loop $column
      (br_if $done (i32.ge_u (local.get $col) (local.get $end)))
      (call $u_phase (local.get $col) (local.get $m))
      (call $u_sum_charges (local.get $col) (local.get $row) (local.get $m))
      (call $u_waved (local.get $col) (local.get $row) (i32.const 16) (local.get $m) (i32.const 0))
      (local.set $s (i32.add (local.get $row) (i32.mul (i32.load offset=12 (local.get $col)) (i32.const 160))))
      (loop $wave
        (local.set $e
          (f64.add (local.get $e)
            (f64.mul
              (f64.mul (f64.const 0.5) (f64.load offset=8 (local.get $row)))
              (f64.add
                (f64.add
                  (f64.add
                    (f64.mul (f64.load offset=16 (local.get $row)) (f64.load offset=16 (local.get $row)))
                    (f64.mul (f64.load offset=24 (local.get $row)) (f64.load offset=24 (local.get $row))))
                  (f64.mul (f64.load offset=32 (local.get $row)) (f64.load offset=32 (local.get $row))))
                (f64.mul (f64.load offset=40 (local.get $row)) (f64.load offset=40 (local.get $row)))))))
        (local.set $row (i32.add (local.get $row) (i32.const 160)))
        (br_if $wave (i32.lt_u (local.get $row) (local.get $s))))
      (local.set $col (i32.add (local.get $col) (i32.const 32)))
      (br $column)))
  ;; the sheets' part: the charges' pull along z on the whole box
  (local.set $x (call $u_pull (local.get $n)))
  (local.set $e
    (f64.add (local.get $e)
      (f64.mul (f64.mul (f64.load offset=472 (local.get $ps)) (local.get $x)) (local.get $x))))
  ;; a molecule's own clouds: its two pushes along x and z, and its energy
  (local.set $q0 (f64.load offset=384 (local.get $ps)))
  (local.set $q1 (f64.load offset=400 (local.get $ps)))
  (local.set $arm (f64.load offset=96 (global.get $WU5)))
  (local.set $up (f64.mul (local.get $arm) (f64.load offset=112 (global.get $WU5))))
  (local.set $a (f64.mul (local.get $arm) (f64.load offset=104 (global.get $WU5))))
  (local.set $b
    (f64.sub (local.get $up)
      (f64.mul (f64.mul (f64.const 2.0) (f64.load offset=88 (global.get $WU5))) (local.get $up))))  ;; w0
  (local.set $sq (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $b) (local.get $b))))
  (local.set $hh (f64.mul (f64.mul (f64.const 2.0) (local.get $a)) (f64.mul (f64.const 2.0) (local.get $a))))
  (local.set $c1 (call $u_slope_of (local.get $sq)))
  (local.set $ox
    (f64.add
      (f64.mul (f64.mul (local.get $q0) (local.get $c1)) (local.get $a))
      (f64.mul
        (f64.mul (local.get $q1) (call $u_slope_of (local.get $hh)))
        (f64.mul (f64.const 2.0) (local.get $a)))))
  (local.set $oz (f64.mul (f64.mul (local.get $q0) (local.get $c1)) (local.get $b)))
  (local.set $own
    (f64.add
      (f64.add
        (f64.mul
          (f64.mul (f64.const 0.5)
            (f64.add
              (f64.mul (local.get $q0) (local.get $q0))
              (f64.mul (f64.const 2.0) (f64.mul (local.get $q1) (local.get $q1)))))
          (call $u_height_of (f64.const 0.0)))
        (f64.mul
          (f64.mul (f64.const 2.0) (f64.mul (local.get $q0) (local.get $q1)))
          (call $u_height_of (local.get $sq))))
      (f64.mul (f64.mul (local.get $q1) (local.get $q1)) (call $u_height_of (local.get $hh)))))
  ;; onto the field, molecule by molecule
  (local.set $pull (f64.mul (f64.load offset=464 (local.get $ps)) (local.get $x)))
  (local.set $k (i32.const 0))
  (loop $mol
    (local.set $at
      (i32.add
        (i32.add (local.get $to) (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 48)))
        (i32.shl (i32.and (local.get $k) (i32.const 1)) (i32.const 3))))
    (local.set $ax (i32.add (global.get $UAXIS5) (i32.mul (local.get $k) (i32.const 96))))
    (local.set $fw (i32.add (global.get $UFW5) (i32.mul (local.get $k) (i32.const 96))))
    (local.set $vx (f64x2.mul (f64x2.splat (local.get $ox)) (v128.load offset=0 (local.get $ax))))
    (local.set $vz (f64x2.mul (f64x2.splat (local.get $oz)) (v128.load offset=64 (local.get $ax))))
    (local.set $xz (f64.mul (local.get $ox) (f64.load offset=16 (local.get $ax))))
    (local.set $zz (f64.mul (local.get $oz) (f64.load offset=80 (local.get $ax))))
    (v128.store offset=0 (local.get $fw)
      (f64x2.add
        (v128.load offset=0 (local.get $fw))
        (f64x2.sub (call $pair_xy (local.get $at)) (local.get $vz))))
    (f64.store offset=16 (local.get $fw)
      (f64.add
        (f64.load offset=16 (local.get $fw))
        (f64.sub (f64.sub (f64.load offset=32 (local.get $at)) (local.get $pull)) (local.get $zz))))
    (local.set $at (i32.add (local.get $at) (i32.mul (local.get $half) (i32.const 48))))
    (v128.store offset=32 (local.get $fw)
      (f64x2.add
        (v128.load offset=32 (local.get $fw))
        (f64x2.sub (f64x2.sub (call $pair_xy (local.get $at)) (local.get $vz)) (local.get $vx))))
    (f64.store offset=48 (local.get $fw)
      (f64.add
        (f64.load offset=48 (local.get $fw))
        (f64.sub
          (f64.sub (f64.sub (f64.load offset=32 (local.get $at)) (local.get $pull)) (local.get $zz))
          (local.get $xz))))
    (local.set $at (i32.add (local.get $at) (i32.mul (local.get $half) (i32.const 48))))
    (v128.store offset=64 (local.get $fw)
      (f64x2.add
        (v128.load offset=64 (local.get $fw))
        (f64x2.add (f64x2.sub (call $pair_xy (local.get $at)) (local.get $vz)) (local.get $vx))))
    (f64.store offset=80 (local.get $fw)
      (f64.add
        (f64.load offset=80 (local.get $fw))
        (f64.add
          (f64.sub (f64.sub (f64.load offset=32 (local.get $at)) (local.get $pull)) (local.get $zz))
          (local.get $xz))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $k) (local.get $n))))
  (f64.sub (local.get $e) (f64.mul (f64.convert_i32_s (local.get $n)) (local.get $own))))

;; $pair_xy(p) -> v128: x at p and y 16 bytes on, one lane each.
(func $pair_xy (param $p i32) (result v128)
  (v128.load64_lane offset=0 1 (i32.add (local.get $p) (i32.const 16)) (v128.load64_zero offset=0 (local.get $p))))

;; $u_blank(n): the row past the last molecule 0.0, in USITE5, UPW5 and the first set's dipoles, which an odd n's last
;; lane pair reads. No result.
(func $u_blank (param $n i32)
  (if (i32.and (local.get $n) (i32.const 1))
    (then
      (call $u_zero (i32.add (global.get $USITE5) (i32.mul (local.get $n) (i32.const 96))) (i32.const 96))))
  (call $u_zero (i32.add (global.get $UPASS5) (i32.const 640)) (i32.const 32)))

;; $u_pull(n) -> f64: the sum over every lane pair of the charge times z, the lanes' sum (whole5.rs, part 5, Mz).
(func $u_pull (param $n i32) (result f64)
  (local $a i32) (local $t v128) (local $q i32) (local $s i32) (local $k i32)
  (local.set $q (i32.add (global.get $UWORKW5) (i32.const 491520)))
  (loop $kind
    (local.set $s (i32.add (global.get $USITE5) (i32.shl (local.get $a) (i32.const 5))))
    (local.set $k (i32.const 0))
    (loop $two_
      (local.set $t
        (f64x2.add (local.get $t)
          (f64x2.mul
            (v128.load offset=0 (local.get $q))
            (v128.load64_lane offset=16 1
              (i32.add (local.get $s) (i32.const 96))
              (v128.load64_zero offset=16 (local.get $s))))))
      (local.set $q (i32.add (local.get $q) (i32.const 16)))
      (local.set $s (i32.add (local.get $s) (i32.const 192)))
      (local.set $k (i32.add (local.get $k) (i32.const 2)))
      (br_if $two_ (i32.lt_u (local.get $k) (local.get $n))))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $kind (i32.lt_u (local.get $a) (i32.const 3))))
  (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t))))

;; $u_slope_of(r2) -> f64: the whole cloud's slope b1 at the square r2.
(func $u_slope_of (param $r2 f64) (result f64)
  (local $u f64)
  (local.set $u (f64.mul (local.get $r2) (f64.load offset=112 (global.get $UPASS5))))
  (f64.mul
    (f64.load offset=128 (global.get $UPASS5))
    (f64.sub (f64.const 4.375)
      (f64.mul (local.get $u) (f64.sub (f64.const 5.25) (f64.mul (local.get $u) (f64.const 1.875)))))))

;; $u_height_of(r2) -> f64: the whole cloud's potential at the square r2.
(func $u_height_of (param $r2 f64) (result f64)
  (local $u f64)
  (local.set $u (f64.mul (local.get $r2) (f64.load offset=112 (global.get $UPASS5))))
  (f64.mul
    (f64.load offset=96 (global.get $UPASS5))
    (f64.sub (f64.const 2.1875)
      (f64.mul (local.get $u)
        (f64.sub (f64.const 2.1875)
          (f64.mul (local.get $u) (f64.sub (f64.const 1.3125) (f64.mul (local.get $u) (f64.const 0.3125)))))))))

;; $u_dipoles(n, o): THE BENT SEATS' WAVES: the whole field's dipoles of order o, their sums, which stay in the rows,
;; and their field added to the round's (WHOLE.md B5; whole5.rs, part 6, "Rounds").
;;   n: n5. o: 0 or 1. No result; nothing done where the pass has no waves. Reads UDIP5's array o. Adds to UBENT5's.
;; Must not break: the sheets' part leaves the sum before the own part, 4.375 over the cube of RC, joins it.
(func $u_dipoles (param $n i32) (param $o i32)
  (local $ps i32) (local $d i32) (local $to i32) (local $m i32) (local $from_ i32) (local $row i32)
  (local $col i32) (local $end i32) (local $pull f64) (local $own f64) (local $k i32) (local $at i32)
  (local $a i32) (local $g i32)
  (local.set $ps (global.get $UPASS5))
  (if (i32.eqz (i32.load offset=496 (local.get $ps)))
    (then
      (return)))
  (local.set $d (i32.add (global.get $UWORKW5) (i32.const 176128)))
  (local.set $to (i32.add (global.get $UWORKW5) (i32.const 69632)))
  (local.set $m (i32.load offset=504 (local.get $ps)))
  (local.set $from_ (i32.add (global.get $UDIP5) (i32.mul (local.get $o) (i32.const 46080))))
  (drop (call $u_lanes (local.get $n) (local.get $from_) (i32.const 32) (local.get $d)))
  (call $u_zero (local.get $to) (i32.mul (local.get $m) (i32.const 48)))
  (local.set $row (global.get $UWAVE5))
  (local.set $col (i32.add (global.get $UWORKW5) (i32.const 528384)))
  (local.set $end (i32.add (local.get $col) (i32.shl (i32.load offset=496 (local.get $ps)) (i32.const 5))))
  (loop $column
    (call $u_phase (local.get $col) (local.get $m))
    (call $u_sum_dipoles (local.get $col) (local.get $row) (local.get $m) (local.get $d)
      (i32.add (i32.const 48) (i32.shl (local.get $o) (i32.const 5))))
    (call $u_waved (local.get $col) (local.get $row)
      (i32.add (i32.const 48) (i32.shl (local.get $o) (i32.const 5)))
      (local.get $m)
      (i32.const 0))
    (local.set $row (i32.add (local.get $row) (i32.mul (i32.load offset=12 (local.get $col)) (i32.const 160))))
    (local.set $col (i32.add (local.get $col) (i32.const 32)))
    (br_if $column (i32.lt_u (local.get $col) (local.get $end))))
  (local.set $pull (f64.mul (f64.load offset=464 (local.get $ps)) (call $u_lift (local.get $d) (local.get $m))))
  (local.set $own (f64.mul (f64.const 4.375) (f64.load offset=128 (local.get $ps))))
  (local.set $k (i32.const 0))
  (loop $mol
    (local.set $at
      (i32.add
        (i32.add (local.get $to) (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 48)))
        (i32.shl (i32.and (local.get $k) (i32.const 1)) (i32.const 3))))
    (local.set $a (i32.add (local.get $from_) (i32.shl (local.get $k) (i32.const 5))))
    (local.set $g
      (i32.add
        (i32.add (global.get $UBENT5) (i32.mul (local.get $o) (i32.const 46080)))
        (i32.shl (local.get $k) (i32.const 5))))
    (v128.store offset=0 (local.get $g)
      (f64x2.add
        (v128.load offset=0 (local.get $g))
        (f64x2.add (call $pair_xy (local.get $at))
          (f64x2.mul (f64x2.splat (local.get $own)) (v128.load offset=0 (local.get $a))))))
    (f64.store offset=16 (local.get $g)
      (f64.add
        (f64.load offset=16 (local.get $g))
        (f64.add
          (f64.sub (f64.load offset=32 (local.get $at)) (local.get $pull))
          (f64.mul (local.get $own) (f64.load offset=16 (local.get $a))))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $k) (local.get $n)))))

;; $u_lift(d, m) -> f64: the lanes' sum of the z of m lane pairs of dipoles.
(func $u_lift (param $d i32) (param $m i32) (result f64)
  (local $t v128) (local $k i32)
  (loop $two_
    (local.set $t (f64x2.add (local.get $t) (v128.load offset=32 (local.get $d))))
    (local.set $d (i32.add (local.get $d) (i32.const 48)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $two_ (i32.lt_u (local.get $k) (local.get $m))))
  (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t))))

;; $u_push(n, wf): THE WAVES' PUSHES (WHOLE.md B5; whole5.rs, part 8): of P on the charges, of the charges on P, and
;; of the bent seats on each other.
;;   n: n5. wf: the whole field's weight. No result; nothing done where the pass has no waves. Reads UPW5, UDIP5, the
;;   rows' sums. Adds to USLOPE5.
;; Must not break: within a column the field of P's sums, the charges' push, then the seats' two.
(func $u_push (param $n i32) (param $wf f64)
  (local $ps i32) (local $w i32) (local $m i32) (local $half i32) (local $d i32) (local $vw v128) (local $a i32)
  (local $end i32) (local $t v128) (local $to i32) (local $row i32) (local $col i32) (local $pull f64)
  (local $q0 f64) (local $q1 f64) (local $k i32) (local $at i32) (local $s i32)
  (local.set $ps (global.get $UPASS5))
  (if (i32.eqz (i32.load offset=496 (local.get $ps)))
    (then
      (return)))
  (local.set $w (global.get $UWORKW5))
  (local.set $m (i32.load offset=500 (local.get $ps)))
  (local.set $half (i32.load offset=504 (local.get $ps)))
  (local.set $d (i32.add (local.get $w) (i32.const 176128)))
  (drop
    (call $u_lanes (local.get $n)
      (i32.add (global.get $UPW5) (i32.const 64))
      (i32.const 96)
      (call $u_lanes (local.get $n)
        (i32.add (global.get $UPW5) (i32.const 32))
        (i32.const 96)
        (call $u_lanes (local.get $n) (global.get $UPW5) (i32.const 96) (local.get $d)))))
  (if (i32.load offset=256 (global.get $WU5)) (then (call $r_lanes (local.get $n) (local.get $wf))))
  ;; the seats' two sets: wf (m0 + m1), and -(wf m1)
  (drop
    (call $u_lanes (local.get $n) (global.get $UDIP5) (i32.const 32) (i32.add (local.get $w) (i32.const 282624))))
  (drop
    (call $u_lanes (local.get $n)
      (i32.add (global.get $UDIP5) (i32.const 46080))
      (i32.const 32)
      (i32.add (local.get $w) (i32.const 319488))))
  (local.set $vw (f64x2.splat (local.get $wf)))
  (local.set $a (i32.add (local.get $w) (i32.const 282624)))
  (local.set $end (i32.add (local.get $a) (i32.mul (local.get $half) (i32.const 48))))
  (loop $word
    (local.set $t (v128.load offset=36864 (local.get $a)))
    (v128.store offset=0 (local.get $a)
      (f64x2.mul (local.get $vw) (f64x2.add (v128.load offset=0 (local.get $a)) (local.get $t))))
    (v128.store offset=36864 (local.get $a) (f64x2.neg (f64x2.mul (local.get $vw) (local.get $t))))
    (local.set $a (i32.add (local.get $a) (i32.const 16)))
    (br_if $word (i32.lt_u (local.get $a) (local.get $end))))
  (local.set $to (i32.add (local.get $w) (i32.const 69632)))
  (call $u_zero (local.get $to) (i32.mul (local.get $m) (i32.const 48)))
  (local.set $row (global.get $UWAVE5))
  (local.set $col (i32.add (local.get $w) (i32.const 528384)))
  (local.set $end (i32.add (local.get $col) (i32.shl (i32.load offset=496 (local.get $ps)) (i32.const 5))))
  (loop $column
    (call $u_phase (local.get $col) (local.get $m))
    (call $u_sum_dipoles (local.get $col) (local.get $row) (local.get $m) (local.get $d) (i32.const 112))
    (call $u_waved (local.get $col) (local.get $row) (i32.const 112) (local.get $m) (i32.const 1))
    (call $u_pressed (local.get $col) (local.get $row) (i32.const 16) (i32.const 0) (local.get $m) (local.get $d))
    (if (i32.load offset=256 (global.get $WU5)) (then (call $r_pressed (local.get $col) (local.get $row) (local.get $half)))
      (else
    (call $u_pressed (local.get $col) (local.get $row) (i32.const 48) (i32.const 80) (local.get $half)
      (i32.add (local.get $w) (i32.const 282624)))
    (if (i32.eqz (i32.and (i32.load offset=16 (global.get $WU5)) (i32.const 8192)))
      (then
        (call $u_pressed (local.get $col) (local.get $row) (i32.const 80) (i32.const 0) (local.get $half)
          (i32.add (local.get $w) (i32.const 319488)))))))
    (local.set $row (i32.add (local.get $row) (i32.mul (i32.load offset=12 (local.get $col)) (i32.const 160))))
    (local.set $col (i32.add (local.get $col) (i32.const 32)))
    (br_if $column (i32.lt_u (local.get $col) (local.get $end))))
  (local.set $pull (f64.mul (f64.load offset=464 (local.get $ps)) (call $u_lift (local.get $d) (local.get $m))))
  (local.set $q0 (f64.mul (local.get $pull) (f64.load offset=384 (local.get $ps))))
  (local.set $q1 (f64.mul (local.get $pull) (f64.load offset=400 (local.get $ps))))
  (local.set $k (i32.const 0))
  (loop $mol
    (local.set $at
      (i32.add
        (i32.add (local.get $to) (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 48)))
        (i32.shl (i32.and (local.get $k) (i32.const 1)) (i32.const 3))))
    (local.set $s (i32.add (global.get $USLOPE5) (i32.mul (local.get $k) (i32.const 96))))
    (v128.store offset=0 (local.get $s)
      (f64x2.add (v128.load offset=0 (local.get $s)) (call $pair_xy (local.get $at))))
    (f64.store offset=16 (local.get $s)
      (f64.add
        (f64.load offset=16 (local.get $s))
        (f64.sub (f64.load offset=32 (local.get $at)) (local.get $q0))))
    (local.set $at (i32.add (local.get $at) (i32.mul (local.get $half) (i32.const 48))))
    (v128.store offset=32 (local.get $s)
      (f64x2.add (v128.load offset=32 (local.get $s)) (call $pair_xy (local.get $at))))
    (f64.store offset=48 (local.get $s)
      (f64.add
        (f64.load offset=48 (local.get $s))
        (f64.sub (f64.load offset=32 (local.get $at)) (local.get $q1))))
    (local.set $at (i32.add (local.get $at) (i32.mul (local.get $half) (i32.const 48))))
    (v128.store offset=64 (local.get $s)
      (f64x2.add (v128.load offset=64 (local.get $s)) (call $pair_xy (local.get $at))))
    (f64.store offset=80 (local.get $s)
      (f64.add
        (f64.load offset=80 (local.get $s))
        (f64.sub (f64.load offset=32 (local.get $at)) (local.get $q1))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $k) (local.get $n)))))

;; ---------------------------------------------------------------------------------------------
;; onto the atoms, and the pass (whole5.rs, parts 10 and 11)

;; $u_spread(n, wn, wf) -> f64: EVERY PUSH ONTO THE ATOMS: the charges' own, the seats' shares and the axes' slopes,
;; in the kernel's units (WHOLE.md B8; whole5.rs, part 10).
;;   As $u_fields. Result: the sizes of the pushes, kJ/mol an angstrom. Reads UFW5, UFN5, USLOPE5, UTURN5, UATOM5,
;;   UAXIS5. Adds to F5.
;; Must not break: v T0 for the oxygen and (w0 T0) + T for a hydrogen; the sizes atom by atom.
(func $u_spread (param $n i32) (param $wn f64) (param $wf f64) (result f64)
  (local $i0 i32) (local $sum f64) (local $ps i32) (local $unit v128) (local $w f64) (local $vw v128)
  (local $v0 v128) (local $kx v128) (local $kz v128) (local $whole i32) (local $twice i32) (local $base i32)
  (local $a v128) (local $b v128) (local $q0 v128) (local $q1 v128) (local $s i32) (local $f0 i32)
  (local $ex v128) (local $ez v128) (local $gx v128) (local $gz v128) (local $hx v128) (local $hz v128)
  (local $g i32) (local $ax i32) (local $xx v128) (local $xz v128) (local $zx v128) (local $zz v128)
  (local $at i32) (local $to i32) (local $ox v128) (local $oz v128) (local $px v128) (local $pz v128)
  (local $qx v128) (local $qz v128)
  (local.set $ps (global.get $UPASS5))
  ;; p0, p1
  (local.set $unit
    (f64x2.splat (f64.mul (f64.load offset=144 (global.get $WU5)) (f64.load offset=152 (global.get $WU5)))))
  (local.set $w (f64.load offset=88 (global.get $WU5)))  ;; w0
  (local.set $vw (f64x2.splat (local.get $w)))
  (local.set $v0 (f64x2.splat (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $w)))))
  (local.set $kx
    (f64x2.splat
      (f64.div (f64.const 1.0)
        (f64.mul
          (f64.mul (f64.const 2.0) (f64.load offset=96 (global.get $WU5)))
          (f64.load offset=104 (global.get $WU5))))))
  (local.set $kz
    (f64x2.splat
      (f64.div (f64.const 1.0)
        (f64.mul
          (f64.mul (f64.const 2.0) (f64.load offset=96 (global.get $WU5)))
          (f64.load offset=112 (global.get $WU5))))))
  (local.set $whole (f64.ne (local.get $wf) (f64.const 0.0)))
  (local.set $twice (i32.and (local.get $whole) (f64.ne (local.get $wn) (local.get $wf))))
  (local.set $base (select (global.get $UFW5) (global.get $UFN5) (local.get $whole)))
  (local.set $a (f64x2.splat (select (local.get $wf) (local.get $wn) (local.get $whole))))
  (local.set $b (f64x2.splat (f64.sub (local.get $wn) (local.get $wf))))
  (local.set $q0 (v128.load offset=384 (local.get $ps)))
  (local.set $q1 (v128.load offset=400 (local.get $ps)))
  (loop $mol
    (local.set $s (i32.add (global.get $USLOPE5) (i32.mul (local.get $i0) (i32.const 96))))
    (local.set $f0 (i32.add (local.get $base) (i32.mul (local.get $i0) (i32.const 96))))
    (local.set $ex (f64x2.mul (local.get $a) (v128.load offset=0 (local.get $f0))))
    (local.set $ez (f64x2.mul (local.get $a) (v128.load offset=16 (local.get $f0))))
    (local.set $gx (f64x2.mul (local.get $a) (v128.load offset=32 (local.get $f0))))
    (local.set $gz (f64x2.mul (local.get $a) (v128.load offset=48 (local.get $f0))))
    (local.set $hx (f64x2.mul (local.get $a) (v128.load offset=64 (local.get $f0))))
    (local.set $hz (f64x2.mul (local.get $a) (v128.load offset=80 (local.get $f0))))
    (if (local.get $twice)
      (then
        (local.set $f0 (i32.add (global.get $UFN5) (i32.mul (local.get $i0) (i32.const 96))))
        (local.set $ex
          (f64x2.add (local.get $ex) (f64x2.mul (local.get $b) (v128.load offset=0 (local.get $f0)))))
        (local.set $ez
          (f64x2.add (local.get $ez) (f64x2.mul (local.get $b) (v128.load offset=16 (local.get $f0)))))
        (local.set $gx
          (f64x2.add (local.get $gx) (f64x2.mul (local.get $b) (v128.load offset=32 (local.get $f0)))))
        (local.set $gz
          (f64x2.add (local.get $gz) (f64x2.mul (local.get $b) (v128.load offset=48 (local.get $f0)))))
        (local.set $hx
          (f64x2.add (local.get $hx) (f64x2.mul (local.get $b) (v128.load offset=64 (local.get $f0)))))
        (local.set $hz
          (f64x2.add (local.get $hz) (f64x2.mul (local.get $b) (v128.load offset=80 (local.get $f0)))))))
    ;; the three charges' pushes
    (local.set $ex (f64x2.add (v128.load offset=0 (local.get $s)) (f64x2.mul (local.get $q0) (local.get $ex))))
    (local.set $ez (f64x2.add (v128.load offset=16 (local.get $s)) (f64x2.mul (local.get $q0) (local.get $ez))))
    (local.set $gx (f64x2.add (v128.load offset=32 (local.get $s)) (f64x2.mul (local.get $q1) (local.get $gx))))
    (local.set $gz (f64x2.add (v128.load offset=48 (local.get $s)) (f64x2.mul (local.get $q1) (local.get $gz))))
    (local.set $hx (f64x2.add (v128.load offset=64 (local.get $s)) (f64x2.mul (local.get $q1) (local.get $hx))))
    (local.set $hz (f64x2.add (v128.load offset=80 (local.get $s)) (f64x2.mul (local.get $q1) (local.get $hz))))
    ;; the axes' slopes: y = z cross x, so its slope is shared by the other two, times kx and kz
    (local.set $g (i32.add (global.get $UTURN5) (i32.mul (local.get $i0) (i32.const 96))))
    (local.set $ax (i32.add (global.get $UAXIS5) (i32.mul (local.get $i0) (i32.const 96))))
    (local.set $xx
      (f64x2.mul (local.get $kx)
        (f64x2.add
          (v128.load offset=0 (local.get $g))
          (call $u_cross (i32.add (local.get $g) (i32.const 32)) (i32.add (local.get $ax) (i32.const 64))))))
    (local.set $xz
      (f64x2.mul (local.get $kx)
        (f64x2.replace_lane 1
          (f64x2.splat
            (f64.add
              (f64.load offset=16 (local.get $g))
              (f64.sub
                (f64.mul (f64.load offset=32 (local.get $g)) (f64.load offset=72 (local.get $ax)))
                (f64.mul (f64.load offset=40 (local.get $g)) (f64.load offset=64 (local.get $ax))))))
          (f64.const 0.0))))
    (local.set $zx
      (f64x2.mul (local.get $kz)
        (f64x2.add
          (v128.load offset=64 (local.get $g))
          (call $u_cross (local.get $ax) (i32.add (local.get $g) (i32.const 32))))))
    (local.set $zz
      (f64x2.mul (local.get $kz)
        (f64x2.replace_lane 1
          (f64x2.splat
            (f64.add
              (f64.load offset=80 (local.get $g))
              (f64.sub
                (f64.mul (f64.load offset=0 (local.get $ax)) (f64.load offset=40 (local.get $g)))
                (f64.mul (f64.load offset=8 (local.get $ax)) (f64.load offset=32 (local.get $g))))))
          (f64.const 0.0))))
    (local.set $at (i32.add (global.get $UATOM5) (i32.mul (local.get $i0) (i32.const 96))))
    (local.set $to (i32.add (global.get $F5) (i32.mul (local.get $i0) (i32.const 72))))
    (local.set $ox
      (f64x2.mul (local.get $unit)
        (f64x2.add
          (f64x2.add (v128.load offset=0 (local.get $at)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $zx)))
          (f64x2.mul (local.get $v0) (local.get $ex)))))
    (local.set $oz
      (f64x2.mul (local.get $unit)
        (f64x2.add
          (f64x2.add (v128.load offset=16 (local.get $at)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $zz)))
          (f64x2.mul (local.get $v0) (local.get $ez)))))
    (local.set $px
      (f64x2.mul (local.get $unit)
        (f64x2.add
          (f64x2.sub (v128.load offset=32 (local.get $at)) (f64x2.add (local.get $zx) (local.get $xx)))
          (f64x2.add (f64x2.mul (local.get $vw) (local.get $ex)) (local.get $gx)))))
    (local.set $pz
      (f64x2.mul (local.get $unit)
        (f64x2.add
          (f64x2.sub (v128.load offset=48 (local.get $at)) (f64x2.add (local.get $zz) (local.get $xz)))
          (f64x2.add (f64x2.mul (local.get $vw) (local.get $ez)) (local.get $gz)))))
    (local.set $qx
      (f64x2.mul (local.get $unit)
        (f64x2.add
          (f64x2.sub (v128.load offset=64 (local.get $at)) (f64x2.sub (local.get $zx) (local.get $xx)))
          (f64x2.add (f64x2.mul (local.get $vw) (local.get $ex)) (local.get $hx)))))
    (local.set $qz
      (f64x2.mul (local.get $unit)
        (f64x2.add
          (f64x2.sub (v128.load offset=80 (local.get $at)) (f64x2.sub (local.get $zz) (local.get $xz)))
          (f64x2.add (f64x2.mul (local.get $vw) (local.get $ez)) (local.get $hz)))))
    (v128.store offset=0 (local.get $to) (f64x2.add (v128.load offset=0 (local.get $to)) (local.get $ox)))
    (f64.store offset=16 (local.get $to)
      (f64.add (f64.load offset=16 (local.get $to)) (f64x2.extract_lane 0 (local.get $oz))))
    (v128.store offset=24 (local.get $to) (f64x2.add (v128.load offset=24 (local.get $to)) (local.get $px)))
    (f64.store offset=40 (local.get $to)
      (f64.add (f64.load offset=40 (local.get $to)) (f64x2.extract_lane 0 (local.get $pz))))
    (v128.store offset=48 (local.get $to) (f64x2.add (v128.load offset=48 (local.get $to)) (local.get $qx)))
    (f64.store offset=64 (local.get $to)
      (f64.add (f64.load offset=64 (local.get $to)) (f64x2.extract_lane 0 (local.get $qz))))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.add
          (f64.add
            (f64.abs (f64x2.extract_lane 0 (local.get $ox)))
            (f64.abs (f64x2.extract_lane 1 (local.get $ox))))
          (f64.abs (f64x2.extract_lane 0 (local.get $oz))))))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.add
          (f64.add
            (f64.abs (f64x2.extract_lane 0 (local.get $px)))
            (f64.abs (f64x2.extract_lane 1 (local.get $px))))
          (f64.abs (f64x2.extract_lane 0 (local.get $pz))))))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.add
          (f64.add
            (f64.abs (f64x2.extract_lane 0 (local.get $qx)))
            (f64.abs (f64x2.extract_lane 1 (local.get $qx))))
          (f64.abs (f64x2.extract_lane 0 (local.get $qz))))))
    (local.set $i0 (i32.add (local.get $i0) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i0) (local.get $n))))
  (local.get $sum))

;; $u_cross(a, b) -> v128: the x and the y of a cross b, three f64 each.
(func $u_cross (param $a i32) (param $b i32) (result v128)
  (f64x2.replace_lane 1
    (f64x2.splat
      (f64.sub
        (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=16 (local.get $b)))
        (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=8 (local.get $b)))))
    (f64.sub
      (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=0 (local.get $b)))
      (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=16 (local.get $b))))))

;; $u_run(n, wn, wf) -> f64 f64: THE WHOLE LIQUID ANSWERS (WHOLE.md B11; whole5.rs, part 11): wf times the whole
;; field's answer and wn - wf times the near one's.
;;   n: n5, 1 to 1,440. wn, wf: not both 0.0. Result: the energy, kJ/mol, 0.0 for a near look; the pushes' sizes,
;;   kJ/mol an angstrom. Reads R5 and WU5. Adds to F5. Writes the energies @176 to @216 of WU5 ($u_answer has @160
;;   and @168).
;; Must not break: the order of the parts.
(func $u_run (param $n i32) (param $wn f64) (param $wf f64) (result f64 f64)
  (local $far f64) (local $e f64) (local $whole i32) (local $eq f64) (local $sum f64)
  (local.set $whole (f64.ne (local.get $wf) (f64.const 0.0)))
  (call $u_sites (local.get $n))
  (local.set $eq (call $u_fields (local.get $n) (local.get $wn) (local.get $wf)))
  (if (local.get $whole)
    (then
      (local.set $eq (f64.add (local.get $eq) (call $u_waves (local.get $n))))))
  (call $u_answer (local.get $n) (local.get $wn) (local.get $wf))
  (call $u_back (local.get $n) (local.get $wn) (local.get $wf))
  (if (local.get $whole)
    (then
      (call $u_push (local.get $n) (local.get $wf))
      (if (i32.eqz (i32.and (i32.load offset=16 (global.get $WU5)) (i32.const 1024)))
        (then
          (local.set $far (call $u_far (local.get $n) (local.get $wf)))))))
  (local.set $sum (call $u_spread (local.get $n) (local.get $wn) (local.get $wf)))
  (f64.store offset=216 (global.get $WU5) (local.get $sum))  ;; the sizes
  (if (local.get $whole)
    (then
      (local.set $e
        (f64.mul
          (f64.add
            (f64.add
              (f64.add (f64.load offset=160 (global.get $WU5)) (f64.load offset=168 (global.get $WU5)))
              (local.get $far))
            (local.get $eq))
          (f64.load offset=144 (global.get $WU5))))  ;; near third, bending, unit
      (f64.store offset=176 (global.get $WU5) (local.get $far))  ;; far third
      (f64.store offset=184 (global.get $WU5) (local.get $eq))  ;; charges
      (f64.store offset=208 (global.get $WU5) (local.get $e))))  ;; the pass's energy
  (local.get $e)
  (local.get $sum))

;; $u_framed() -> i32: 1 where law 6 or law 7 stands, and a frame and an allotment are refused: the refusals gain 1
;; and why is 12 (WHOLE.md B11). 0 under the other laws, and nothing written.
(func $u_framed (result i32)
  (if (i32.and (i32.ne (i32.load offset=0 (global.get $LW5)) (i32.const 6))
        (i32.ne (i32.load offset=0 (global.get $LW5)) (i32.const 7)))
    (then
      (return (i32.const 0))))
  (i32.store offset=0 (global.get $WU5) (i32.add (i32.load offset=0 (global.get $WU5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $WU5) (i32.const 12))  ;; why
  (i32.const 1))

;; $u_energy(k) -> f64: a part of the last whole pass's energy: 0 the near third, 1 the bending, 2 the far third, 3
;; the charges, hartree; 4 the whole, kJ/mol; 5 the last pass's sizes, kJ/mol an angstrom. 0.0 for another k.
(func $u_energy (export "u_energy") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 5))
    (then
      (return (f64.const 0.0))))
  (if (i32.gt_u (local.get $k) (i32.const 3))
    (then
      (return (f64.load offset=176 (i32.add (global.get $WU5) (i32.shl (local.get $k) (i32.const 3)))))))
  (f64.load offset=160 (i32.add (global.get $WU5) (i32.shl (local.get $k) (i32.const 3)))))

;; $u_waves_of() -> i32: the waves of the last pass, +v and -v as two; 0 for a pass with none.
(func $u_waves_of (export "u_waves") (result i32)
  (i32.load offset=20 (global.get $WU5)))  ;; waves

;; $u_high() -> f64: the height of the column's box in the last pass that had waves, bohr.
(func $u_high (export "u_high") (result f64)
  (f64.load offset=192 (global.get $WU5)))  ;; the height
