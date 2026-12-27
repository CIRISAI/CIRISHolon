;; src_s5s/9w_seat5.wat: the seat and the far pull, src_s5u/9w_seat5.wat, with one edit of briefs/FINE.md B3: $j_bad
;; takes law 7 as it takes law 6, where s_law laid it (stands @12 of WU5). Under laws 0 to 6 every bit is the whole
;; answer's text's. Its first lines follow as they stand.
;; src_s5u/9w_seat5.wat: the seat and the far pull, src_s5j/9w_seat5.wat, with one edit of briefs/WHOLE.md B3: $j_bad
;; lets the far pull's row stand under law 6 too, and refuses a pass where law 6 is the bank's law but u_law has not
;; laid it, or another law is over u_law's rows (stands @12 of WU5, 9f_fit5u.wat). Under laws 0 to 5 that word is 0,
;; and every bit is the joined text's. Its first lines follow as they stand.
;; =====================================================================================================
;; 9w_seat5.wat -- tier S5j, the seat, the cloud's own energy, the far pull and its sheets, and law 5.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water molecule's minus charge does not sit on its oxygen. It sits a little way toward the hydrogens, at a seat.
;;   This fragment finds each molecule's seat from its three balls, works out how the seats pull and push, and hands
;;   every push back to the balls. Two molecules far apart still pull a little. Past fourteen steps of the atom's
;;   ruler no pair is looked at, so the slab is cut into thin sheets, and each molecule feels all the sheets at once.
;;   One call lays all of it as the bank's sixth law.
;;
;; WHY IT EXISTS.
;;   The wires built one by one meet here in one law (briefs/JOINED.md, brief 18): the charge's seat, a cloud on each
;;   charge, and the far pull with nothing left out. Tests J0 to J5, gate5j.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   Seat.lean, `sum_kept`, `turning_kept` and `work_kept`: the push on a seat, shared by its weights, keeps the
;;   molecule's push, its turning and its work, which $j_field computes; `water`: the three weights are 1 together.
;;   FieldCloud.lean, `cloud_near` and `cloud_sum`: the pairs inside the cut and the own part make the whole field
;;   energy of the clouded charges, and $j_own is a molecule's own part.
;;   Sheet.lean, `slope` and `ends`: $j_poly is what the switch leaves out of a sheet; `no_push_on_itself`,
;;   `spline_one`, `spline_place` and `spline_slope`: the grid's pushes, which $j_sheets computes, sum to 0 on one
;;   sheet, and the three points hold one molecule at its place.
;;
;; SPEC.    engine/kernel/briefs/JOINED.md, B1 to B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/seat5.rs: the fifteen parts of its head comment; `weight`,
;;          `seat`, `seats`, `Field`, `Pull`, `table`, and on `Mirror` `joins`, `joined_rows_bad`, `head_is_wide`,
;;          `record5`, `law_five`, `sheets`, `j_own`, `j_sheet`, `j_points`, `j_hash`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   The head of the two maps, 128 bytes at $YMAP5 and at $ZMAP5: the rows laid i32 @0; source i32 @4; then f64: the
;;            hydrogen's charge q @8, e; how far one water bends along its x, y and z @16, @24 and @32, cubic bohr;
;;            the arm @40, bohr; the sine @48 and the cosine @56 of the half angle; the seat d @64, bohr; C6 @72,
;;            hartree bohr^6; the function's cut @80, bohr; zeros.
;;   $JW5     0x63D0000, 64 bytes: the sheets' points i32 @0 and their energy f64 @8, kJ/mol, in the last pass that
;;            had them.
;;   $JHEAD5  0x63D0040, 128 bytes: the pairs' head that the last y_fit that stood read (9q_fit5y.wat writes it).
;;   $JROW5   0x63D00C0, 128 bytes: two rows in TERM5's form. @0 the far pull, kind 9: p0 its size, kJ/mol
;;            angstrom^6; p4 and p5 the switch's ends, angstrom. @64 the seat, kind 10: p0 the weight w of a hydrogen.
;;   $JPASS5  0x63D0200, 240 bytes, laid once a pass by $j_open: w @0; v = 1 - (2 w) @8; then a number in two lanes at
;;            each of: the cut's square @16, one over it @32, one over the cut @48, one over its cube @64, the cut
;;            @80; the charges' products times the unit: seat and seat @96, seat and hydrogen @112, hydrogen and seat
;;            @144.
;;            i32: cloud @128, seated @132, far @136, each 1 where its part stands. f64 of the far pull: p0 @160, v1
;;            @168, D @176, the square of its cut @184. The pairs' fit has its two seats @192 and @216.
;;   $SEAT5   0x63D1000, 48 bytes a molecule: its seat x, y, z in angstrom @0 (a pass) and in bohr @24 (the third
;;            water's run and the triples' fit).
;;   $JGRID5  0x63E2000 and $JPHI5 0x63EA000, 4,096 f64 each: the oxygens' numbers at the points along z, and what the
;;            sheets have at each.
;;   $JTAB5   0x63F2000, 8,192 f64: words 4096 - k and 4096 + k hold a sheet's energy times its area k points away.
;;   Record 5 of $LBANK5, @1632: record 4's words, with d @280, C6 @288 and the function's cut @296 past them.
;;   Written but owned by others: the count of $LBANK5; loff @4 of $LW5; argmin @12 of $XW5; the COULOMB_SF row's p2
;;   of
;;   $TERM5; the first 144 bytes of $SCR5, fi and fj; the oxygens' z in $F5. Read: $R5, $SPECIES5, $CONST5, side5 @648
;;   of $HEAD0, record 2 of $LBANK5.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv, $m_fnv_on, $m_term, $m_charge. 9k_law5.wat: $l_law.
;; 9s_sum5.wat:
;;            $z_rows.
;; CALLED BY. 99_water5.wat: $m_forces calls $j_open, $j_field, $j_far and $j_sheets, and $m_tables_bad $j_bad.
;;            9s_sum5.wat: $j_seat, $j_held, $j_wide, $j_law. 9q_fit5y.wat and 9t_fit5z.wat: $j_seat, $j_weight,
;;            and the last $j_record. 9p_poly5.wat: $j_wide.
;; EXPORTS.   j_own, j_sheet, j_points, j_hash.
;; CERTIFIED. pins5j.json (PINS5J_SHAPE.md); gate5j.mjs, scripts5j.mjs, plants5j.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level.
;;   Two lanes hold two whole lines, and a sum takes them one after another. Under laws 0 to 4 no row of $JROW5 stands
;;   and the COULOMB_SF row's p2 is 0.0: the pass then calls $j_open alone of this fragment, and writes $JPASS5.
;;
;; CONSTANTS.
;;   2.1875, 1.3125, 0.3125; 4.375, 5.25, 1.875   the cloud's potential and its slope over r, over the cut (JOINED.md
;;           B5; FieldCloud.lean).
;;   10.0, 15.0, 6.0, 30.0   the far pull's switch over t from 0 to 1, t t t (10 - 15 t + 6 t t), and its slope.
;;   2.5, 3.0; 2.0, 2.5, 6 / 7   the switch's whole over a sheet, $j_poly (Sheet.lean, `slope`).
;;   0.25, 4.0, 4,096   the grid's step, angstrom, one over it, and its most points. 0.5, 0.75   the quadratic spline.
;;   8.0 ca = 2 x 4.0 ca   the slope of a sum of squares along a grid of 4 points an angstrom.
;;   0x1.921fb54442d18p+1   pi. 0x1.7e43c8800759cp+996 = 1.0e300, the largest p0 of a row.
;;   12.0, 14.0   the ends of the far pull's switch, bohr, the third water's own. 3.0   the cloud's word, p2.
;;   128, 256, 512, 1024, 2048   z_law's bits for law 5: the function, the third water, the seat, the far pull, the
;;           cloud. 3997   record 5's columns: record 4's 413 and 512 + 1,024 + 2,048.
;;   9, 10, 7   the kinds of the two rows, and the species of a row on no site pair. 1632, 320   record 5 and its
;;   bytes. 72, 48   a molecule's bytes in $R5 and $F5, and in $SEAT5.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the seat (JOINED.md B4; referee, part 3)

;; $j_weight(d, arm, cosine) -> f64: w, the weight of each hydrogen in the seat a distance d up the bisector, d over
;; ((2 arm) cosine) (referee `weight`; Seat.lean). Reads and writes nothing.
(func $j_weight (param $d f64) (param $arm f64) (param $cosine f64) (result f64)
  (f64.div (local.get $d) (f64.mul (f64.mul (f64.const 2.0) (local.get $arm)) (local.get $cosine))))

;; $j_seat(m, w, to): THE SEAT OF A MOLECULE, S = ((v O) + (w H1)) + (w H2) with v = 1 - (2 w), on x, y and z (referee
;; `seat`). With w 0.0 it is the oxygen's place.
;;   m: nine f64, the places of O, H1 and H2. w: $j_weight's. to: where the three go. No result.
;; Must not break: it is $j_lay's grouping, for the fits' seat and the pass's are one rule.
(func $j_seat (param $m i32) (param $w f64) (param $to i32)
  (local $wv v128) (local $ov v128) (local $v f64)
  (local.set $v (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $w))))
  (local.set $wv (f64x2.splat (local.get $w)))
  (local.set $ov (f64x2.splat (local.get $v)))
  (v128.store offset=0 (local.get $to)
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $ov) (v128.load offset=0 (local.get $m)))
        (f64x2.mul (local.get $wv) (v128.load offset=24 (local.get $m))))
      (f64x2.mul (local.get $wv) (v128.load offset=48 (local.get $m)))))
  (f64.store offset=16 (local.get $to)
    (f64.add
      (f64.add (f64.mul (local.get $v) (f64.load offset=16 (local.get $m)))
        (f64.mul (local.get $w) (f64.load offset=40 (local.get $m))))
      (f64.mul (local.get $w) (f64.load offset=64 (local.get $m))))))

;; ---------------------------------------------------------------------------------------------
;; the pass's constants (JOINED.md B4 to B6; referee `Mirror::joins`)

;; $j_open(n) -> i32: WHAT THE LAW'S ROWS SAY OF THE PASS, once a pass, into JPASS5: the cloud, the seat and the far
;; pull, and the words they read; where the seat's row stands, every molecule's seat.
;;   n: n5. Result: 1 where the field stands on the seats. Reads the COULOMB_SF row, JROW5, SPECIES5, R5. Writes
;;   JPASS5 and SEAT5.
(func $j_open (param $n i32) (result i32)
  (local $crow i32) (local $rc f64) (local $irc f64) (local $irc2 f64) (local $w f64) (local $c f64) (local $a f64)
  (local $b f64) (local $v f64)
  (local.set $crow (call $m_term (i32.const 1)))
  (local.set $rc (f64.load offset=24 (local.get $crow)))
  (local.set $irc (f64.div (f64.const 1.0) (local.get $rc)))
  (local.set $irc2 (f64.div (f64.const 1.0) (f64.mul (local.get $rc) (local.get $rc))))
  (v128.store offset=16 (global.get $JPASS5) (f64x2.splat (f64.mul (local.get $rc) (local.get $rc))))  ;; rc2
  (v128.store offset=32 (global.get $JPASS5) (f64x2.splat (local.get $irc2)))  ;; irc2
  (v128.store offset=48 (global.get $JPASS5) (f64x2.splat (local.get $irc)))  ;; irc
  (v128.store offset=64 (global.get $JPASS5) (f64x2.splat (f64.mul (local.get $irc) (local.get $irc2))))  ;; irc3
  (v128.store offset=80 (global.get $JPASS5) (f64x2.splat (local.get $rc)))  ;; rc
  ;; cloud
  (i32.store offset=128 (global.get $JPASS5) (f64.eq (f64.load offset=32 (local.get $crow)) (f64.const 3.0)))
  ;; JROW5's first row, kind 9, the far pull: its cut's square, and one over its ends' squares
  (i32.store offset=136 (global.get $JPASS5) (i32.eq (i32.load offset=0 (global.get $JROW5)) (i32.const 9)))  ;; far
  (if (i32.load offset=136 (global.get $JPASS5))
    (then
      (f64.store offset=160 (global.get $JPASS5) (f64.load offset=16 (global.get $JROW5)))  ;; p0
      (local.set $a (f64.load offset=48 (global.get $JROW5)))  ;; p4
      (local.set $b (f64.load offset=56 (global.get $JROW5)))  ;; p5
      (local.set $v (f64.div (f64.const 1.0) (f64.mul (local.get $a) (local.get $a))))
      (f64.store offset=168 (global.get $JPASS5) (local.get $v))  ;; v1
      (f64.store offset=176 (global.get $JPASS5)
        (f64.sub (local.get $v) (f64.div (f64.const 1.0) (f64.mul (local.get $b) (local.get $b)))))  ;; D
      (f64.store offset=184 (global.get $JPASS5) (f64.mul (local.get $b) (local.get $b)))))  ;; cut2
  ;; its second row, kind 10, the seat
  (i32.store offset=132 (global.get $JPASS5) (i32.eq (i32.load offset=64 (global.get $JROW5)) (i32.const 10)))
  (if (i32.eqz (i32.load offset=132 (global.get $JPASS5))) (then (return (i32.const 0))))  ;; seated
  (local.set $w (f64.load offset=80 (global.get $JROW5)))  ;; p0
  (f64.store offset=0 (global.get $JPASS5) (local.get $w))  ;; w
  (f64.store offset=8 (global.get $JPASS5) (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $w))))  ;; v
  ;; the products (COULOMB charge_a) charge_b of the seats, of a seat and a hydrogen, of a hydrogen and a seat
  (local.set $c (f64.load offset=16 (local.get $crow)))
  (local.set $a (call $m_charge (i32.const 0)))
  (local.set $b (call $m_charge (i32.const 1)))
  (v128.store offset=96 (global.get $JPASS5)
    (f64x2.splat (f64.mul (f64.mul (local.get $c) (local.get $a)) (local.get $a))))
  (v128.store offset=112 (global.get $JPASS5)
    (f64x2.splat (f64.mul (f64.mul (local.get $c) (local.get $a)) (local.get $b))))
  (v128.store offset=144 (global.get $JPASS5)
    (f64x2.splat (f64.mul (f64.mul (local.get $c) (local.get $b)) (local.get $a))))
  (call $j_lay (local.get $n))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; the seats (JOINED.md B4; referee, parts 3 and 7)

;; $j_lay(n): A SEAT A MOLECULE, in angstrom: S = ((v O) + (w H1)) + (w H2) on each of x, y and z, into SEAT5.
;;   n: n5. No result. Reads the pass's w and v = 1 - (2 w) in JPASS5, R5. Writes SEAT5's first n rows @0.
;; Must not break: each number's grouping, which the fits and the third water take in bohr.
(func $j_lay (param $n i32)
  (local $m i32) (local $r i32) (local $s i32) (local $wv v128) (local $ov v128) (local $w f64) (local $o f64)
  (local.set $w (f64.load offset=0 (global.get $JPASS5)))  ;; w
  (local.set $o (f64.load offset=8 (global.get $JPASS5)))  ;; v
  (local.set $wv (f64x2.splat (local.get $w)))
  (local.set $ov (f64x2.splat (local.get $o)))
  (local.set $r (global.get $R5))
  (local.set $s (global.get $SEAT5))
  ;; one pass: molecule m; x and y as two lanes, then z
  (block $done
    (loop $molecule
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (v128.store offset=0 (local.get $s)
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $ov) (v128.load offset=0 (local.get $r)))
            (f64x2.mul (local.get $wv) (v128.load offset=24 (local.get $r))))
          (f64x2.mul (local.get $wv) (v128.load offset=48 (local.get $r)))))
      (f64.store offset=16 (local.get $s)
        (f64.add
          (f64.add (f64.mul (local.get $o) (f64.load offset=16 (local.get $r)))
            (f64.mul (local.get $w) (f64.load offset=40 (local.get $r))))
          (f64.mul (local.get $w) (f64.load offset=64 (local.get $r)))))
      (local.set $r (i32.add (local.get $r) (i32.const 72)))
      (local.set $s (i32.add (local.get $s) (i32.const 48)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $molecule))))

;; $j_line(r2, qq, want) -> (e v128, k v128): KIND 1 ON TWO LINES, the cloud or the shifted force of $m_forces' lanes.
;;   r2: the squares of their lengths. qq: the charges' products times the unit. want: 1 where e is read, else e is
;;   +0.0. Result: a lane past the cut is +0.0 in both. Reads JPASS5.
(func $j_line (param $r2 v128) (param $qq v128) (param $want i32) (result v128 v128)
  (local $in v128) (local $inv v128) (local $u v128) (local $e v128) (local $k v128)
  (local.set $in (v128.not (f64x2.ge (local.get $r2) (v128.load offset=16 (global.get $JPASS5)))))  ;; rc2
  (local.set $inv (f64x2.div (v128.const f64x2 1.0 1.0) (f64x2.sqrt (local.get $r2))))
  (if (i32.load offset=128 (global.get $JPASS5))  ;; cloud
    (then
      (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=32 (global.get $JPASS5))))  ;; irc2
      (if (local.get $want)
        (then
          (local.set $e
            (f64x2.mul (local.get $qq)
              (f64x2.sub (local.get $inv)
                (f64x2.mul (v128.load offset=48 (global.get $JPASS5))  ;; irc
                  (f64x2.sub (v128.const f64x2 2.1875 2.1875)
                    (f64x2.mul (local.get $u)
                      (f64x2.sub (v128.const f64x2 2.1875 2.1875)
                        (f64x2.mul (local.get $u)
                          (f64x2.sub (v128.const f64x2 1.3125 1.3125)
                            (f64x2.mul (local.get $u) (v128.const f64x2 0.3125 0.3125)))))))))))))
      (local.set $k
        (f64x2.mul (local.get $qq)
          (f64x2.sub (f64x2.mul (local.get $inv) (f64x2.mul (local.get $inv) (local.get $inv)))
            (f64x2.mul (v128.load offset=64 (global.get $JPASS5))  ;; irc3
              (f64x2.sub (v128.const f64x2 4.375 4.375)
                (f64x2.mul (local.get $u)
                  (f64x2.sub (v128.const f64x2 5.25 5.25)
                    (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))))))
    (else
      (local.set $e
        (f64x2.mul (local.get $qq)
          (f64x2.add (f64x2.sub (local.get $inv) (v128.load offset=48 (global.get $JPASS5)))
            (f64x2.div
              ;; rc
              (f64x2.sub (f64x2.mul (local.get $r2) (local.get $inv)) (v128.load offset=80 (global.get $JPASS5)))
              (v128.load offset=16 (global.get $JPASS5))))))
      (local.set $k
        (f64x2.mul (f64x2.mul (local.get $qq) (local.get $inv))
          (f64x2.sub (f64x2.mul (local.get $inv) (local.get $inv)) (v128.load offset=32 (global.get $JPASS5)))))))
  (v128.and (local.get $e) (local.get $in))
  (v128.and (local.get $k) (local.get $in)))

;; $j_field(ri, rj, si, sj, shx, shy, out, want) -> (e f64, size f64): THE SEATS' FIELD OF A PAIR (referee `seats`):
;; the five site pairs (0, 0), (0, 1), (0, 2), (1, 0) and (2, 0), site 0 the seat, under kind 1's own test, and their
;; pushes shared among the sites.
;;   ri, rj: the molecules' sites in R5. si, sj: their rows of SEAT5. shx, shy: the shift. out: 1 for an Out pair,
;;   whose pushes are left. want: 1 where e is read.
;; Result: the five energies' sum, and that of their pushes' sizes, 0.0 for an Out pair. Reads R5, SEAT5, JPASS5. Adds
;; to fi and fj, the first 144 bytes of SCR5.
;; Must not break: the sums from +0.0 in that order; gi = (p00 + p01) + p02 and gj = (p00 + p10) + p20; fi0 + (v gi),
;; (fi1 + p10) + (w gi), (fi2 + p20) + (w gi), and for j the same with the signs changed.
(func $j_field (param $ri i32) (param $rj i32) (param $si i32) (param $sj i32) (param $shx f64) (param $shy f64)
  (param $out i32) (param $want i32) (result f64 f64)
  (local $hix v128) (local $hiy v128) (local $hiz v128) (local $hjx v128) (local $hjy v128) (local $hjz v128)
  (local $sx v128) (local $sy v128) (local $sz v128) (local $sr v128) (local $bx v128) (local $by v128)
  (local $bz v128) (local $br v128) (local $ax v128) (local $ay v128) (local $az v128) (local $ar v128)
  (local $se v128) (local $sk v128) (local $be v128) (local $bk v128) (local $ae v128) (local $ak v128)
  (local $t v128) (local $u v128) (local $w v128) (local $e f64) (local $size f64) (local $s i32)
  (local $gx f64) (local $gy f64) (local $gz f64) (local $g v128) (local $wg v128) (local $wz f64)
  ;; each molecule's two hydrogens, side by side
  (local.set $hix (v128.load64_lane offset=48 1 (local.get $ri) (v128.load64_zero offset=24 (local.get $ri))))
  (local.set $hiy (v128.load64_lane offset=56 1 (local.get $ri) (v128.load64_zero offset=32 (local.get $ri))))
  (local.set $hiz (v128.load64_lane offset=64 1 (local.get $ri) (v128.load64_zero offset=40 (local.get $ri))))
  (local.set $hjx (v128.load64_lane offset=48 1 (local.get $rj) (v128.load64_zero offset=24 (local.get $rj))))
  (local.set $hjy (v128.load64_lane offset=56 1 (local.get $rj) (v128.load64_zero offset=32 (local.get $rj))))
  (local.set $hjz (v128.load64_lane offset=64 1 (local.get $rj) (v128.load64_zero offset=40 (local.get $rj))))
  ;; the separations, d = (a - b) - shift on x and y, d = a - b on z, and r2 = (dx dx + dy dy) + dz dz
  ;; the two seats, in both lanes
  (local.set $sx
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=0 (local.get $si)) (v128.load64_splat offset=0 (local.get $sj)))
      (f64x2.splat (local.get $shx))))
  (local.set $sy
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=8 (local.get $si)) (v128.load64_splat offset=8 (local.get $sj)))
      (f64x2.splat (local.get $shy))))
  (local.set $sz
    (f64x2.sub (v128.load64_splat offset=16 (local.get $si)) (v128.load64_splat offset=16 (local.get $sj))))
  (local.set $sr
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $sx) (local.get $sx)) (f64x2.mul (local.get $sy) (local.get $sy)))
      (f64x2.mul (local.get $sz) (local.get $sz))))
  ;; i's seat, j's two hydrogens
  (local.set $bx
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=0 (local.get $si)) (local.get $hjx))
      (f64x2.splat (local.get $shx))))
  (local.set $by
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=8 (local.get $si)) (local.get $hjy))
      (f64x2.splat (local.get $shy))))
  (local.set $bz (f64x2.sub (v128.load64_splat offset=16 (local.get $si)) (local.get $hjz)))
  (local.set $br
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $bx) (local.get $bx)) (f64x2.mul (local.get $by) (local.get $by)))
      (f64x2.mul (local.get $bz) (local.get $bz))))
  ;; i's two hydrogens, j's seat
  (local.set $ax
    (f64x2.sub
      (f64x2.sub (local.get $hix) (v128.load64_splat offset=0 (local.get $sj)))
      (f64x2.splat (local.get $shx))))
  (local.set $ay
    (f64x2.sub
      (f64x2.sub (local.get $hiy) (v128.load64_splat offset=8 (local.get $sj)))
      (f64x2.splat (local.get $shy))))
  (local.set $az (f64x2.sub (local.get $hiz) (v128.load64_splat offset=16 (local.get $sj))))
  (local.set $ar
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $ax) (local.get $ax)) (f64x2.mul (local.get $ay) (local.get $ay)))
      (f64x2.mul (local.get $az) (local.get $az))))
  ;; with none of the five in the cut the pair adds nothing
  (if (i64x2.all_true
        (v128.and (f64x2.ge (local.get $sr) (v128.load offset=16 (global.get $JPASS5)))
          (v128.and (f64x2.ge (local.get $br) (v128.load offset=16 (global.get $JPASS5)))
            (f64x2.ge (local.get $ar) (v128.load offset=16 (global.get $JPASS5))))))
    (then (return (f64.const 0.0) (f64.const 0.0))))
  (call $j_line (local.get $sr) (v128.load offset=96 (global.get $JPASS5)) (local.get $want))
  (local.set $sk)
  (local.set $se)
  (call $j_line (local.get $br) (v128.load offset=112 (global.get $JPASS5)) (local.get $want))
  (local.set $bk)
  (local.set $be)
  (call $j_line (local.get $ar) (v128.load offset=144 (global.get $JPASS5)) (local.get $want))
  (local.set $ak)
  (local.set $ae)
  (local.set $e
    (f64.add
      (f64.add
        (f64.add
          (f64.add (f64.add (f64.const 0.0) (f64x2.extract_lane 0 (local.get $se)))
            (f64x2.extract_lane 0 (local.get $be)))
          (f64x2.extract_lane 1 (local.get $be)))
        (f64x2.extract_lane 0 (local.get $ae)))
      (f64x2.extract_lane 1 (local.get $ae))))
  (if (local.get $out) (then (return (local.get $e) (f64.const 0.0))))
  ;; the pushes k d, in the separations' places
  (local.set $sx (f64x2.mul (local.get $sk) (local.get $sx)))
  (local.set $sy (f64x2.mul (local.get $sk) (local.get $sy)))
  (local.set $sz (f64x2.mul (local.get $sk) (local.get $sz)))
  (local.set $bx (f64x2.mul (local.get $bk) (local.get $bx)))
  (local.set $by (f64x2.mul (local.get $bk) (local.get $by)))
  (local.set $bz (f64x2.mul (local.get $bk) (local.get $bz)))
  (local.set $ax (f64x2.mul (local.get $ak) (local.get $ax)))
  (local.set $ay (f64x2.mul (local.get $ak) (local.get $ay)))
  (local.set $az (f64x2.mul (local.get $ak) (local.get $az)))
  ;; their sizes, (|x| + |y|) + |z|
  (local.set $t
    (f64x2.add (f64x2.add (f64x2.abs (local.get $sx)) (f64x2.abs (local.get $sy))) (f64x2.abs (local.get $sz))))
  (local.set $u
    (f64x2.add (f64x2.add (f64x2.abs (local.get $bx)) (f64x2.abs (local.get $by))) (f64x2.abs (local.get $bz))))
  (local.set $w
    (f64x2.add (f64x2.add (f64x2.abs (local.get $ax)) (f64x2.abs (local.get $ay))) (f64x2.abs (local.get $az))))
  (local.set $size
    (f64.add
      (f64.add
        (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 0 (local.get $u)))
          (f64x2.extract_lane 1 (local.get $u)))
        (f64x2.extract_lane 0 (local.get $w)))
      (f64x2.extract_lane 1 (local.get $w))))
  ;; a push a lane becomes x and y side by side: t of lane 0 and u of lane 1
  (local.set $s (global.get $SCR5))
  (local.set $sx (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $sx) (local.get $sy)))
  ;; onto i: gi = (p00 + p01) + p02
  (local.set $t (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $bx) (local.get $by)))
  (local.set $u (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $bx) (local.get $by)))
  (local.set $bx (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ax) (local.get $ay)))
  (local.set $by (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ax) (local.get $ay)))
  (local.set $g (f64x2.add (f64x2.add (local.get $sx) (local.get $t)) (local.get $u)))
  (local.set $gz
    (f64.add (f64.add (f64x2.extract_lane 0 (local.get $sz)) (f64x2.extract_lane 0 (local.get $bz)))
      (f64x2.extract_lane 1 (local.get $bz))))
  (v128.store offset=0 (local.get $s)
    (f64x2.add (v128.load offset=0 (local.get $s))
      (f64x2.mul (v128.load64_splat offset=8 (global.get $JPASS5)) (local.get $g))))
  (f64.store offset=16 (local.get $s)
    (f64.add (f64.load offset=16 (local.get $s)) (f64.mul (f64.load offset=8 (global.get $JPASS5)) (local.get $gz))))
  (local.set $wg (f64x2.mul (v128.load64_splat offset=0 (global.get $JPASS5)) (local.get $g)))
  (local.set $wz (f64.mul (f64.load offset=0 (global.get $JPASS5)) (local.get $gz)))
  (v128.store offset=24 (local.get $s)
    (f64x2.add (f64x2.add (v128.load offset=24 (local.get $s)) (local.get $bx)) (local.get $wg)))
  (f64.store offset=40 (local.get $s)
    (f64.add (f64.add (f64.load offset=40 (local.get $s)) (f64x2.extract_lane 0 (local.get $az))) (local.get $wz)))
  (v128.store offset=48 (local.get $s)
    (f64x2.add (f64x2.add (v128.load offset=48 (local.get $s)) (local.get $by)) (local.get $wg)))
  (f64.store offset=64 (local.get $s)
    (f64.add (f64.add (f64.load offset=64 (local.get $s)) (f64x2.extract_lane 1 (local.get $az))) (local.get $wz)))
  ;; off j: gj = (p00 + p10) + p20
  (local.set $g (f64x2.add (f64x2.add (local.get $sx) (local.get $bx)) (local.get $by)))
  (local.set $gz
    (f64.add (f64.add (f64x2.extract_lane 0 (local.get $sz)) (f64x2.extract_lane 0 (local.get $az)))
      (f64x2.extract_lane 1 (local.get $az))))
  (v128.store offset=72 (local.get $s)
    (f64x2.sub (v128.load offset=72 (local.get $s))
      (f64x2.mul (v128.load64_splat offset=8 (global.get $JPASS5)) (local.get $g))))
  (f64.store offset=88 (local.get $s)
    (f64.sub (f64.load offset=88 (local.get $s)) (f64.mul (f64.load offset=8 (global.get $JPASS5)) (local.get $gz))))
  (local.set $wg (f64x2.mul (v128.load64_splat offset=0 (global.get $JPASS5)) (local.get $g)))
  (local.set $wz (f64.mul (f64.load offset=0 (global.get $JPASS5)) (local.get $gz)))
  (v128.store offset=96 (local.get $s)
    (f64x2.sub (f64x2.sub (v128.load offset=96 (local.get $s)) (local.get $t)) (local.get $wg)))
  (f64.store offset=112 (local.get $s)
    (f64.sub (f64.sub (f64.load offset=112 (local.get $s)) (f64x2.extract_lane 0 (local.get $bz))) (local.get $wz)))
  (v128.store offset=120 (local.get $s)
    (f64x2.sub (f64x2.sub (v128.load offset=120 (local.get $s)) (local.get $u)) (local.get $wg)))
  (f64.store offset=136 (local.get $s)
    (f64.sub (f64.sub (f64.load offset=136 (local.get $s)) (f64x2.extract_lane 1 (local.get $bz))) (local.get $wz)))
  (local.get $e) (local.get $size))

;; ---------------------------------------------------------------------------------------------
;; the far pull (JOINED.md B6; referee, parts 8 to 10)

;; $j_far(rr) -> (e f64, k f64): THE FAR PULL OF TWO OXYGENS (referee `Pull::at`): V = 1 / rr; S = 0 and T = 0 where V
;; is v1 or over, else t = (v1 - V) / D, q = t t, S = (q t) ((10 - (15 t)) + (6 q)), T = ((30 q) ((1 - t) (1 - t))) /
;; D; with c = 1 - S, V2 = V V and V3 = V2 V, e = -(p0 (V3 c)) and k = -((2 p0) (V2 (((3 V2) c) + (V3 T)))).
;;   rr: the square of their distance, angstrom squared, under the cut's. Reads JPASS5's p0, v1 and D.
(func $j_far (param $rr f64) (result f64 f64)
  (local $v f64) (local $v2 f64) (local $v3 f64) (local $c f64) (local $s f64) (local $ds f64) (local $t f64)
  (local $q f64) (local $p0 f64)
  (local.set $p0 (f64.load offset=160 (global.get $JPASS5)))  ;; p0
  (local.set $v (f64.div (f64.const 1.0) (local.get $rr)))
  (if (i32.eqz (f64.ge (local.get $v) (f64.load offset=168 (global.get $JPASS5))))  ;; v1
    (then
      (local.set $t
        (f64.div (f64.sub (f64.load offset=168 (global.get $JPASS5)) (local.get $v))
          (f64.load offset=176 (global.get $JPASS5))))  ;; D
      (local.set $q (f64.mul (local.get $t) (local.get $t)))
      (local.set $s
        (f64.mul (f64.mul (local.get $q) (local.get $t))
          (f64.add (f64.sub (f64.const 10.0) (f64.mul (f64.const 15.0) (local.get $t)))
            (f64.mul (f64.const 6.0) (local.get $q)))))
      (local.set $ds
        (f64.div
          (f64.mul (f64.mul (f64.const 30.0) (local.get $q))
            (f64.mul (f64.sub (f64.const 1.0) (local.get $t)) (f64.sub (f64.const 1.0) (local.get $t))))
          (f64.load offset=176 (global.get $JPASS5))))))
  (local.set $c (f64.sub (f64.const 1.0) (local.get $s)))
  (local.set $v2 (f64.mul (local.get $v) (local.get $v)))
  (local.set $v3 (f64.mul (local.get $v2) (local.get $v)))
  (f64.neg (f64.mul (local.get $p0) (f64.mul (local.get $v3) (local.get $c))))
  (f64.neg
    (f64.mul (f64.mul (f64.const 2.0) (local.get $p0))
      (f64.mul (local.get $v2)
        (f64.add (f64.mul (f64.mul (f64.const 3.0) (local.get $v2)) (local.get $c))
          (f64.mul (local.get $v3) (local.get $ds)))))))

;; $j_poly(t, v1, d) -> f64: P(t) = (v1 A) - (d B): q = t t, f = q q, A = f ((2.5 - (3 t)) + q), B = (f t) ((2 - (2.5
;; t)) + ((6 / 7) q)). Its slope is v1 less d t, times the switch's share (Sheet.lean, `slope`). Reads and writes
;; nothing.
(func $j_poly (param $t f64) (param $v1 f64) (param $d f64) (result f64)
  (local $q f64) (local $f f64)
  (local.set $q (f64.mul (local.get $t) (local.get $t)))
  (local.set $f (f64.mul (local.get $q) (local.get $q)))
  (f64.sub
    (f64.mul (local.get $v1)
      (f64.mul (local.get $f)
        (f64.add (f64.sub (f64.const 2.5) (f64.mul (f64.const 3.0) (local.get $t))) (local.get $q))))
    (f64.mul (local.get $d)
      (f64.mul (f64.mul (local.get $f) (local.get $t))
        (f64.add (f64.sub (f64.const 2.0) (f64.mul (f64.const 2.5) (local.get $t)))
          (f64.mul (f64.div (f64.const 6.0) (f64.const 7.0)) (local.get $q)))))))

;; $j_table(): A SHEET'S ENERGY TIMES ITS AREA AT EACH STEP OF THE GRID (referee `table`), J(h) for h = k 0.25
;; angstrom, from JROW5's first row, into JTAB5: words 4096 - k and 4096 + k hold J at k, k to 4,095, and word 0 k =
;; 4,096.
;; No result. Reads the row's p0, p4 and p5. J over pi is what one oxygen a unit of area at the height h leaves out of
;; the switch: a constant to p4, the polynomial's to p5, and -(p0 / 4) / h^4 past it.
;; Must not break: hh = h h is tested against p4 p4, then p5 p5; b = 0.5 (v0 v0), Q = P(1).
(func $j_table
  (local $k i32) (local $p0 f64) (local $on f64) (local $cut f64) (local $v1 f64) (local $v0 f64) (local $d f64)
  (local $all f64) (local $base f64) (local $hh f64) (local $v f64) (local $j f64)
  (local.set $p0 (f64.load offset=16 (global.get $JROW5)))
  (local.set $on (f64.load offset=48 (global.get $JROW5)))  ;; p4
  (local.set $on (f64.mul (local.get $on) (local.get $on)))
  (local.set $cut (f64.load offset=56 (global.get $JROW5)))  ;; p5
  (local.set $cut (f64.mul (local.get $cut) (local.get $cut)))
  (local.set $v1 (f64.div (f64.const 1.0) (local.get $on)))
  (local.set $v0 (f64.div (f64.const 1.0) (local.get $cut)))
  (local.set $d (f64.sub (local.get $v1) (local.get $v0)))
  (local.set $all (call $j_poly (f64.const 1.0) (local.get $v1) (local.get $d)))
  (local.set $base (f64.mul (f64.const 0.5) (f64.mul (local.get $v0) (local.get $v0))))
  ;; one pass: k steps of the grid
  (loop $step
    (local.set $hh (f64.mul (f64.convert_i32_u (local.get $k)) (f64.const 0.25)))
    (local.set $hh (f64.mul (local.get $hh) (local.get $hh)))
    (local.set $v (f64.div (f64.const 1.0) (local.get $hh)))
    (if (f64.le (local.get $hh) (local.get $on))
      (then
        (local.set $j
          (f64.neg
            (f64.mul (f64.mul (f64.const 0.5) (local.get $p0))
              (f64.add (local.get $base) (f64.mul (local.get $d) (local.get $all)))))))
      (else
        (if (f64.lt (local.get $hh) (local.get $cut))
          (then
            (local.set $j
              (f64.neg
                (f64.mul (f64.mul (f64.const 0.5) (local.get $p0))
                  (f64.add (local.get $base)
                    (f64.mul (local.get $d)
                      (f64.sub (local.get $all)
                        (call $j_poly (f64.div (f64.sub (local.get $v1) (local.get $v)) (local.get $d))
                          (local.get $v1)
                          (local.get $d)))))))))
          (else
            (local.set $j
              (f64.neg
                (f64.mul (f64.mul (f64.const 0.25) (local.get $p0)) (f64.mul (local.get $v) (local.get $v)))))))))
    (f64.store offset=0
      (i32.add (global.get $JTAB5) (i32.shl (i32.sub (i32.const 4096) (local.get $k)) (i32.const 3))) (local.get $j))
    (if (i32.lt_u (local.get $k) (i32.const 4096))
      (then
        (f64.store offset=0
          (i32.add (global.get $JTAB5) (i32.shl (i32.add (i32.const 4096) (local.get $k)) (i32.const 3)))
          (local.get $j))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $step (i32.le_u (local.get $k) (i32.const 4096)))))

;; $j_sheets(n, by) -> (E f64, size f64): THE PULL PAST THE SWITCH, OF EVERY SHEET ON EVERY OXYGEN (referee
;; `Mirror::sheets`). The oxygens' numbers stand on a grid of 0.25 angstrom along z, each molecule on the three points
;; nearest it by the quadratic spline; P at a point is the sum over the points of the number there times J of the
;; height between; E = ca (the sum of the numbers times P), ca = pi / (L L); and a molecule's push is the slope of
;; that sum. Its own sheet is in it: there it stands for the molecule's images across the column.
;;   n: n5, 1 or over. by: the far pairs' weight. Result: E whole, kJ/mol, and the sizes of the pushes with the
;;   weight.
;; Reads R5, side5, JTAB5. Adds to the oxygens' z in F5. Writes JGRID5, JPHI5, JW5.
;; Must not break: P sums over its points ascending; f = -((8 ca) (((x - 0.5) P0 + (-2 x) P1) + (x + 0.5) P2)), then
;; times by. A column over 4,096 points, 1,023 angstrom, or a place that is no number, stops at `unreachable`.
(func $j_sheets (param $n i32) (param $by f64) (result f64 f64)
  (local $r i32) (local $end i32) (local $c f64) (local $x f64) (local $lo f64) (local $hi f64) (local $g i32)
  (local $k i32) (local $at i32) (local $to i32) (local $last i32) (local $ca f64) (local $nb f64) (local $nv v128)
  (local $sum f64) (local $f f64) (local $size f64)
  (local.set $lo (f64.const inf))
  (local.set $hi (f64.const -inf))
  (local.set $end (i32.add (global.get $R5) (i32.mul (local.get $n) (i32.const 72))))
  ;; the column's ends, by the least and the largest nearest point. One pass: a molecule's oxygen
  (local.set $r (global.get $R5))
  (loop $ends
    (local.set $c (f64.nearest (f64.mul (f64.load offset=16 (local.get $r)) (f64.const 4.0))))
    (local.set $lo (f64.min (local.get $lo) (local.get $c)))
    (local.set $hi (f64.max (local.get $hi) (local.get $c)))
    (local.set $r (i32.add (local.get $r) (i32.const 72)))
    (br_if $ends (i32.lt_u (local.get $r) (local.get $end))))
  (local.set $c (f64.add (f64.sub (local.get $hi) (local.get $lo)) (f64.const 3.0)))
  (if (i32.eqz (f64.le (local.get $c) (f64.const 4096.0))) (then (unreachable)))
  (local.set $g (i32.trunc_f64_s (local.get $c)))
  (call $m_zero (global.get $JGRID5) (i32.shl (local.get $g) (i32.const 3)))
  (call $m_zero (global.get $JPHI5) (i32.shl (local.get $g) (i32.const 3)))
  ;; the numbers. One pass: a molecule: x = 4 z less its nearest point, and 0.5 ((0.5 - x) (0.5 - x)), 0.75 - (x x)
  ;; and 0.5 ((0.5 + x) (0.5 + x)) onto the point before it, itself and the next
  (local.set $r (global.get $R5))
  (loop $lay
    (local.set $x (f64.mul (f64.load offset=16 (local.get $r)) (f64.const 4.0)))
    (local.set $c (f64.nearest (local.get $x)))
    (local.set $x (f64.sub (local.get $x) (local.get $c)))
    (local.set $at
      (i32.add (global.get $JGRID5)
        (i32.shl (i32.trunc_f64_s (f64.sub (local.get $c) (local.get $lo))) (i32.const 3))))
    (f64.store offset=0 (local.get $at)
      (f64.add (f64.load offset=0 (local.get $at))
        (f64.mul (f64.const 0.5)
          (f64.mul (f64.sub (f64.const 0.5) (local.get $x)) (f64.sub (f64.const 0.5) (local.get $x))))))
    (f64.store offset=8 (local.get $at)
      (f64.add (f64.load offset=8 (local.get $at))
        (f64.sub (f64.const 0.75) (f64.mul (local.get $x) (local.get $x)))))
    (f64.store offset=16 (local.get $at)
      (f64.add (f64.load offset=16 (local.get $at))
        (f64.mul (f64.const 0.5)
          (f64.mul (f64.add (f64.const 0.5) (local.get $x)) (f64.add (f64.const 0.5) (local.get $x))))))
    (local.set $r (i32.add (local.get $r) (i32.const 72)))
    (br_if $lay (i32.lt_u (local.get $r) (local.get $end))))
  ;; P. One pass: point h, ascending, where it holds a number, onto every point two at a time: each P takes its terms
  ;; in h's order. JPHI5 and JTAB5 have the word past an odd last
  (local.set $last (i32.add (global.get $JPHI5) (i32.shl (local.get $g) (i32.const 3))))
  (loop $point
    (local.set $nb (f64.load offset=0 (i32.add (global.get $JGRID5) (i32.shl (local.get $k) (i32.const 3)))))
    (if (f64.ne (local.get $nb) (f64.const 0.0))
      (then
        (local.set $nv (f64x2.splat (local.get $nb)))
        (local.set $to (global.get $JPHI5))
        (local.set $at
          (i32.add (global.get $JTAB5) (i32.shl (i32.sub (i32.const 4096) (local.get $k)) (i32.const 3))))
        (loop $two
          (v128.store offset=0 (local.get $to)
            (f64x2.add (v128.load offset=0 (local.get $to))
              (f64x2.mul (local.get $nv) (v128.load offset=0 (local.get $at)))))
          (local.set $to (i32.add (local.get $to) (i32.const 16)))
          (local.set $at (i32.add (local.get $at) (i32.const 16)))
          (br_if $two (i32.lt_u (local.get $to) (local.get $last))))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $point (i32.lt_u (local.get $k) (local.get $g))))
  ;; the energy. One pass: point g
  (local.set $k (i32.const 0))
  (loop $gather
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.mul (f64.load offset=0 (i32.add (global.get $JGRID5) (local.get $k)))
          (f64.load offset=0 (i32.add (global.get $JPHI5) (local.get $k))))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $gather (i32.lt_u (local.get $k) (i32.shl (local.get $g) (i32.const 3)))))
  (local.set $ca
    (f64.div (f64.const 0x1.921fb54442d18p+1)
      (f64.mul (f64.load offset=648 (global.get $HEAD0)) (f64.load offset=648 (global.get $HEAD0)))))  ;; side5
  ;; the pushes. One pass: a molecule
  (local.set $r (global.get $R5))
  (local.set $to (global.get $F5))
  (loop $push
    (local.set $x (f64.mul (f64.load offset=16 (local.get $r)) (f64.const 4.0)))
    (local.set $c (f64.nearest (local.get $x)))
    (local.set $x (f64.sub (local.get $x) (local.get $c)))
    (local.set $at
      (i32.add (global.get $JPHI5)
        (i32.shl (i32.trunc_f64_s (f64.sub (local.get $c) (local.get $lo))) (i32.const 3))))
    (local.set $f
      (f64.mul
        (f64.neg
          (f64.mul (f64.mul (f64.const 8.0) (local.get $ca))
            (f64.add
              (f64.add (f64.mul (f64.sub (local.get $x) (f64.const 0.5)) (f64.load offset=0 (local.get $at)))
                (f64.mul (f64.mul (f64.const -2.0) (local.get $x)) (f64.load offset=8 (local.get $at))))
              (f64.mul (f64.add (local.get $x) (f64.const 0.5)) (f64.load offset=16 (local.get $at))))))
        (local.get $by)))
    (f64.store offset=16 (local.get $to) (f64.add (f64.load offset=16 (local.get $to)) (local.get $f)))
    (local.set $size (f64.add (local.get $size) (f64.abs (local.get $f))))
    (local.set $r (i32.add (local.get $r) (i32.const 72)))
    (local.set $to (i32.add (local.get $to) (i32.const 72)))
    (br_if $push (i32.lt_u (local.get $r) (local.get $end))))
  (i32.store offset=0 (global.get $JW5) (local.get $g))  ;; points
  (f64.store offset=8 (global.get $JW5) (f64.mul (local.get $ca) (local.get $sum)))  ;; the sheets' energy
  (f64.load offset=8 (global.get $JW5))
  (local.get $size))

;; ---------------------------------------------------------------------------------------------
;; the readings. Each changes no scene.

;; $j_cloud(rr) -> f64: g(r) = irc (2.1875 - (u (2.1875 - (u (1.3125 - (u 0.3125)))))), u = rr irc2: a cloud's own
;; potential at the square rr of a distance, angstrom squared, a unit of charge. Reads the COULOMB_SF row's cut.
(func $j_cloud (param $rr f64) (result f64)
  (local $rc f64) (local $u f64)
  (local.set $rc (f64.load offset=24 (call $m_term (i32.const 1))))
  (local.set $u
    (f64.mul (local.get $rr) (f64.div (f64.const 1.0) (f64.mul (local.get $rc) (local.get $rc)))))
  (f64.mul (f64.div (f64.const 1.0) (local.get $rc))
    (f64.sub (f64.const 2.1875)
      (f64.mul (local.get $u)
        (f64.sub (f64.const 2.1875)
          (f64.mul (local.get $u) (f64.sub (f64.const 1.3125) (f64.mul (local.get $u) (f64.const 0.3125)))))))))

;; $j_own() -> f64 (export "j_own"): THE CLOUDS' OWN ENERGY OF A MOLECULE, kJ/mol (JOINED.md B5; referee, part 15):
;; what its three charges have in their own clouds and in each other's. Among neighbours the clouds are filled and in
;; steam they are not, so a reading of a steam takes it out.
;; Result: 0.0 where no cloud stands. Reads the COULOMB_SF row, JROW5's second row, SPECIES5, CONST5, m_OH.
;; Must not break: from (0.5 (q0 q0)) g(0), the two hydrogens' with themselves, the seat with each, the two together.
(func $j_own (export "j_own") (result f64)
  (local $crow i32) (local $w f64) (local $h f64) (local $a f64) (local $up f64) (local $b f64) (local $q0 f64)
  (local $q1 f64) (local $at f64) (local $own f64) (local $s f64)
  (local.set $crow (call $m_term (i32.const 1)))
  (if (f64.ne (f64.load offset=32 (local.get $crow)) (f64.const 3.0)) (then (return (f64.const 0.0))))  ;; p2
  (if (i32.eq (i32.load offset=64 (global.get $JROW5)) (i32.const 10))
    (then (local.set $w (f64.load offset=80 (global.get $JROW5)))))
  ;; sinh
  (local.set $h (f64.mul (f64.mul (f64.const 2.0) (global.get $m_OH)) (f64.load offset=0 (global.get $CONST5))))
  (local.set $a (f64.mul (global.get $m_OH) (f64.load offset=0 (global.get $CONST5))))
  (local.set $up (f64.mul (global.get $m_OH) (f64.load offset=8 (global.get $CONST5))))  ;; cosh
  (local.set $b (f64.sub (local.get $up) (f64.mul (f64.mul (local.get $w) (f64.const 2.0)) (local.get $up))))
  (local.set $q0 (call $m_charge (i32.const 0)))
  (local.set $q1 (call $m_charge (i32.const 1)))
  (local.set $at
    (call $j_cloud (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $b) (local.get $b)))))
  (local.set $s
    (f64.mul (f64.mul (f64.const 0.5) (f64.mul (local.get $q0) (local.get $q0))) (call $j_cloud (f64.const 0.0))))
  (local.set $own
    (f64.mul (f64.mul (f64.const 0.5) (f64.mul (local.get $q1) (local.get $q1))) (call $j_cloud (f64.const 0.0))))
  (local.set $s (f64.add (f64.add (local.get $s) (local.get $own)) (local.get $own)))
  (local.set $own (f64.mul (f64.mul (local.get $q0) (local.get $q1)) (local.get $at)))
  (local.set $s (f64.add (f64.add (local.get $s) (local.get $own)) (local.get $own)))
  (local.set $s
    (f64.add (local.get $s)
      (f64.mul (f64.mul (local.get $q1) (local.get $q1)) (call $j_cloud (f64.mul (local.get $h) (local.get $h))))))
  (f64.neg (f64.mul (f64.load offset=16 (local.get $crow)) (local.get $s))))

;; $j_sheet() -> f64 (export "j_sheet"): the sheets' energy in the last pass that had them, kJ/mol.
(func $j_sheet (export "j_sheet") (result f64) (f64.load offset=8 (global.get $JW5)))

;; $j_points() -> i32 (export "j_points"): the points of that pass's grid.
(func $j_points (export "j_points") (result i32) (i32.load offset=0 (global.get $JW5)))

;; $j_hash() -> i64 (export "j_hash"): one FNV-1a 64 over JHEAD5's 128 bytes, record 5's 320 and JROW5's 128.
(func $j_hash (export "j_hash") (result i64)
  (call $m_fnv_on
    (call $m_fnv_on (call $m_fnv (global.get $JHEAD5) (i32.const 128))
      (i32.add (global.get $LBANK5) (i32.const 1632)) (i32.const 320))
    (global.get $JROW5) (i32.const 128)))

;; ---------------------------------------------------------------------------------------------
;; the rows of law 5 (JOINED.md B7; referee, parts 11 to 14)

;; $j_held() -> f64: the weight of a hydrogen in its seat in a pass, JROW5's second row's p0; 0.0 without that row
;; (referee `Mirror::seat_weight`).
(func $j_held (result f64)
  (if (i32.eq (i32.load offset=64 (global.get $JROW5)) (i32.const 10))
    (then (return (f64.load offset=80 (global.get $JROW5)))))
  (f64.const 0.0))

;; $j_bad() -> i32: 1 iff JROW5's rows or the cloud's word are refused (referee `Mirror::joined_rows_bad`). Each rule
;; is written so that a NaN fails it. The COULOMB_SF row's p2 is 0.0, or 3.0 under law 5. Law 6 stands where u_law
;; laid it, and there alone: stands of WU5. A row of kind 9 stands under law 5 or 6 in the first place, with |p0|
;; 1.0e300 or less, p4 over 0.0, p5 over p4 and p5 the COULOMB_SF row's p1 or less. One of kind 10 stands under law 5
;; in the second, with p0 over 0.0 and 0.5 or less.
;; Must not break: called only where S5's own rules hold, so that the COULOMB_SF row stands.
(func $j_bad (result i32)
  (local $five i32) (local $six i32) (local $crow i32) (local $c f64) (local $i i32) (local $row i32)
  (local.set $five (i32.eq (i32.load offset=0 (global.get $LW5)) (i32.const 5)))  ;; llaw
  (local.set $six
    (i32.or (i32.eq (i32.load offset=0 (global.get $LW5)) (i32.const 6))
      (i32.eq (i32.load offset=0 (global.get $LW5)) (i32.const 7))))
  ;; law 6 is u_law's to lay and law 7 s_law's, and no other law stands on their rows
  (if (i32.ne (local.get $six) (i32.load offset=12 (global.get $WU5))) (then (return (i32.const 1))))  ;; stands
  (local.set $crow (call $m_term (i32.const 1)))
  (local.set $c (f64.load offset=32 (local.get $crow)))
  (if (i32.eqz
        (i32.or (f64.eq (local.get $c) (f64.const 0.0))
          (i32.and (local.get $five) (f64.eq (local.get $c) (f64.const 3.0)))))
    (then (return (i32.const 1))))
  ;; one pass: row i of the two
  (loop $rows
    (local.set $row (i32.add (global.get $JROW5) (i32.shl (local.get $i) (i32.const 6))))
    (if (i32.eq (i32.load offset=0 (local.get $row)) (i32.const 9))
      (then
        (if (i32.or (i32.eqz (i32.or (local.get $five) (local.get $six))) (local.get $i))
          (then (return (i32.const 1))))
        (if (i32.eqz (f64.le (f64.abs (f64.load offset=16 (local.get $row))) (f64.const 0x1.7e43c8800759cp+996)))
          (then (return (i32.const 1))))
        (if (i32.eqz (f64.gt (f64.load offset=48 (local.get $row)) (f64.const 0.0))) (then (return (i32.const 1))))
        (if (i32.eqz (f64.gt (f64.load offset=56 (local.get $row)) (f64.load offset=48 (local.get $row))))
          (then (return (i32.const 1))))
        (if (i32.eqz (f64.le (f64.load offset=56 (local.get $row)) (f64.load offset=24 (local.get $crow))))
          (then (return (i32.const 1))))))
    (if (i32.eq (i32.load offset=0 (local.get $row)) (i32.const 10))
      (then
        (if (i32.or (i32.eqz (local.get $five)) (i32.eqz (local.get $i))) (then (return (i32.const 1))))
        (if (i32.eqz (f64.gt (f64.load offset=16 (local.get $row)) (f64.const 0.0))) (then (return (i32.const 1))))
        (if (i32.eqz (f64.le (f64.load offset=16 (local.get $row)) (f64.const 0.5))) (then (return (i32.const 1))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $rows (i32.lt_u (local.get $i) (i32.const 2))))
  (i32.const 0))

;; $j_wide() -> i32: 1 where the head the last y_fit read is not record 2's molecule (referee `Mirror::head_is_wide`):
;; its arm, sine and cosine are record 2's by bits, its seat d and its C6 are 0, and its cut is 8. Laws 3 and 4 are
;; then not that fit's. Before a y_fit stands there is no head, and the word is 0: l_law then refuses as in S5z. Reads
;; JHEAD5, record 2 of LBANK5.
(func $j_wide (result i32)
  (if (i32.eqz (i32.load offset=0 (global.get $JHEAD5))) (then (return (i32.const 0))))  ;; no fit stood
  (if (i64.ne (i64.load offset=40 (global.get $JHEAD5)) (i64.load offset=792 (global.get $LBANK5)))
    (then (return (i32.const 1))))
  (if (i64.ne (i64.load offset=48 (global.get $JHEAD5)) (i64.load offset=800 (global.get $LBANK5)))
    (then (return (i32.const 1))))
  (if (i64.ne (i64.load offset=56 (global.get $JHEAD5)) (i64.load offset=808 (global.get $LBANK5)))
    (then (return (i32.const 1))))
  (if (f64.ne (f64.load offset=64 (global.get $JHEAD5)) (f64.const 0.0)) (then (return (i32.const 1))))
  (if (f64.ne (f64.load offset=72 (global.get $JHEAD5)) (f64.const 0.0)) (then (return (i32.const 1))))
  (f64.ne (f64.load offset=80 (global.get $JHEAD5)) (f64.const 8.0)))

;; $j_record(): RECORD 5 from record 4 and the triples' head, and the bank's count (referee `Mirror::record5`). z_fit
;; calls it once record 4 stands. No result. Reads ZMAP5's head, record 4. Writes record 5 and count.
(func $j_record
  (local $rec i32)
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 1632)))
  (call $m_copy (local.get $rec) (i32.add (global.get $LBANK5) (i32.const 1312)) (i32.const 320))
  (i32.store offset=0 (local.get $rec) (i32.const 5))  ;; id
  (i32.store offset=4 (local.get $rec) (i32.const 3997))  ;; cols
  (f64.store offset=80 (local.get $rec)  ;; q0
    (f64.neg (f64.mul (f64.const 2.0) (f64.load offset=8 (global.get $ZMAP5)))))
  (f64.store offset=88 (local.get $rec) (f64.load offset=8 (global.get $ZMAP5)))  ;; q1
  (f64.store offset=120 (local.get $rec) (f64.load offset=40 (global.get $ZMAP5)))  ;; oh, the head's arm
  (f64.store offset=128 (local.get $rec) (f64.load offset=48 (global.get $ZMAP5)))  ;; sinh, its sine
  (f64.store offset=136 (local.get $rec) (f64.load offset=56 (global.get $ZMAP5)))  ;; cosh, its cosine
  (f64.store offset=280 (local.get $rec) (f64.load offset=64 (global.get $ZMAP5)))  ;; d
  (f64.store offset=288 (local.get $rec) (f64.load offset=72 (global.get $ZMAP5)))  ;; C6
  (f64.store offset=296 (local.get $rec) (f64.load offset=80 (global.get $ZMAP5)))  ;; the function's cut
  (i32.store offset=0 (global.get $LBANK5) (i32.const 6)))  ;; count

;; $j_law(off, fnv) -> i32: LAY LAW 5, past its mask's own refusal (referee `Mirror::law_five`).
;;   off: l_law's seven bits, 128 the contact's function, 256 what a third water adds, 512 the seat, 1,024 the far
;;   pull,
;;   2,048 the cloud: a bit that stands leaves its part out. fnv: the FNV-1a 64 of record 5's 320 bytes.
;; Result: 0; -1 when l_law refuses, and then the rows that stood stand. Writes what l_law writes, loff, argmin,
;; TERM5's row 7, ZROW5, the COULOMB_SF row's p2, JROW5, and with the far pull's row JTAB5.
;; Must not break: p0 of the far pull is (unit_e C6) ((ll ll) ll), ll = unit_l unit_l.
(func $j_law (param $off i32) (param $fnv i64) (result i32)
  (local $rec i32) (local $L f64) (local $ll f64)
  (if (call $l_law (i32.const 5) (i32.and (local.get $off) (i32.const 127)) (local.get $fnv))
    (then (return (i32.const -1))))
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 1632)))
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.store offset=12 (global.get $XW5) (i32.const 0))  ;; argmin
  (call $z_rows (local.get $off) (i32.const 1632) (f64.load offset=296 (local.get $rec)))
  (if (i32.eqz (i32.and (local.get $off) (i32.const 2048)))
    (then (f64.store offset=32 (global.get $TERM5) (f64.const 3.0))))  ;; row 0's p2, the cloud
  (call $m_zero (global.get $JROW5) (i32.const 128))
  (local.set $L (f64.load offset=40 (local.get $rec)))  ;; unit_l
  (local.set $ll (f64.mul (local.get $L) (local.get $L)))
  (if (i32.and (i32.eqz (i32.and (local.get $off) (i32.const 1024)))
        (f64.ne (f64.load offset=288 (local.get $rec)) (f64.const 0.0)))
    (then
      (call $j_row (global.get $JROW5) (i32.const 9)
        (f64.mul (f64.mul (f64.load offset=32 (local.get $rec)) (f64.load offset=288 (local.get $rec)))
          (f64.mul (f64.mul (local.get $ll) (local.get $ll)) (local.get $ll))))
      (f64.store offset=48 (global.get $JROW5) (f64.mul (f64.const 12.0) (local.get $L)))  ;; p4
      (f64.store offset=56 (global.get $JROW5) (f64.mul (f64.const 14.0) (local.get $L)))  ;; p5
      (call $j_table)))
  (if (i32.and (i32.eqz (i32.and (local.get $off) (i32.const 512)))
        (f64.ne (f64.load offset=280 (local.get $rec)) (f64.const 0.0)))
    (then
      (call $j_row (i32.add (global.get $JROW5) (i32.const 64)) (i32.const 10)
        (call $j_weight (f64.load offset=280 (local.get $rec)) (f64.load offset=120 (local.get $rec))
          (f64.load offset=136 (local.get $rec))))))
  (i32.const 0))

;; $j_row(row, kind, p0): a row of JROW5 on no site pair, with record 5's seam (referee `put_row`). No result.
(func $j_row (param $row i32) (param $kind i32) (param $p0 f64)
  (i32.store offset=0 (local.get $row) (local.get $kind))  ;; kind
  (i32.store offset=4 (local.get $row) (i32.const 7))  ;; ta
  (i32.store offset=8 (local.get $row) (i32.const 7))  ;; tb
  (i32.store offset=12 (local.get $row) (i32.load offset=1908 (global.get $LBANK5)))  ;; flags, record 5's fseam
  (f64.store offset=16 (local.get $row) (local.get $p0)))  ;; p0
