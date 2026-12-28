;; =====================================================================================================
;; 9f_fit5u.wat -- tier S5u, the fits of the whole liquid's law, its record, its laying and its doubt
;; (briefs/WHOLE.md B2, B3, B9 and B10).
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Three water molecules close together do not pull as three pairs would. One list holds some hundreds of such
;;   threes, each with the part that the pairs miss, and another list holds pairs. This fragment reads both lists and
;;   finds the numbers of one rule that gives those parts back. The rule asks of each molecule what it feels from all
;;   its neighbors together. A triple of the list counts more where its molecules stand far apart, for there the parts
;;   are small and known well. The fragment also asks how well the rule guesses a triple that it was not shown, and it
;;   keeps what it needs to say how sure the pull and the push of a whole drop are. One call finds the numbers, and
;;   one call lays them as the law by which the next drop moves.
;;
;; WHY IT EXISTS.
;;   No constant of the liquid's law is typed (briefs/WHOLE.md, brief 26): the kernel forms every one of them from
;;   pairs and triples that it solved. The doubt says which triple to solve next, and when to stop. Tests U0, U1, U2,
;;   U7 and U8, gate5u.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line steps: none. Nothing here is drawn.
;;
;; LEAN.
;;   None: the fit is arithmetic on declared tables and claims no theorem.
;;
;; SPEC.    engine/kernel/briefs/WHOLE.md, B2, B3, B9 and B10; briefs/JOINED.md B2 for the head of a map.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fit5u.rs, whose first lines number the parts that the comments
;;          name: `Lines`, `body` to `tell`, `met`, `bent`, `columns`, `shell`, `parts`, `Ridge`, `thirds`, `squares`,
;;          `pairs`, and `Formed`, the calls. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $WU5     0x68F0000, 1,024 bytes, the words of the law: the refused calls i32 @0, the last code i32 @4, fitted i32
;;            @8, stands i32 @12: law 6 is laid; off i32 @16. Then, f64: the reach 18 of the whole field @32, the
;;            reach 12 of the near one @40, the last wave 0.36 @48, r_s @56, b @64, C9 @72, q @80, the seat's weight
;;            w0 @88, the arm @96, its half angle's sine @104 and cosine @112, the bending along x, y and z @120, the
;;            unit of energy @144, one over the unit of length @152. @20 to @28 and @160 to @216 are the pass's
;;            (9g_whole5.wat, 9h_answer5.wat).
;;   $UTAB5   0x68F0400, 4,096 bytes, 468 f64: four whole squares, each number at both its places, a row a multiple of
;;            16 bytes: the even kind's 16 by 16 @0, the across kind's 11 by 11 in rows of 12 @2048, the out kind's 8
;;            by 8 @3104, the both kind's 4 by 4 @3616; zero past them. Hartree.
;;   $UCON5   0x68F3400, 12,288 bytes. What u_const reads, word k f64 @8 k: 0 the triples; 1 the pairs; 2 the ridge
;;            and 3 its place; 4 the root of the mean square error of a triple left out, over its weight, and 5 the
;;            same of one in the fit; 6 the map's source; 7 q; 8 to 19 the mean squares left out, four ridges a pass;
;;            20 to 40 the seven shells' weights, a pass after another; 41 to 47 the shells' errors left out past the
;;            last pass; 48 to 54 the triples a shell; 55 the root mean square of the thirds and 56 of what the
;;            bending leaves of them; 57 the bending, 58 the dipole, 59 C6', 60 C9, 61 to 63 the bending along x, y
;;            and z; 64 to 127 the words of the contacts' fit in the order of YCON5 (9q_fit5y.wat). Hartree and bohr.
;;            Then eighteen digests, i64 @1024: 0 the remainders and the shells; 1, 2, 3 the scales, the normal matrix
;;            and the right side of each pass; 4 the fit's factor; 5 its answer and its errors; 6 the inverse; 7 zero;
;;            8 to 17 the contacts' ten. Then the table of the contacts' function @2048, 1,152 bytes as YTAB5; zero
;;            past it.
;;   $UWORK5  0x9950000, 10,485,760 bytes, the work of a fit, laid below.
;;   $UDOUBT5 0xA350000: the inverse of the last fit, 248 rows of 248 f64 @0; the watched slopes of the energy
;;            @0x80000, 248 f64, and of the push @0x807C0, 248 f64; the frames watched, f64 @0x80F80.
;;   Written but owned by others: record 6 @1952 and the count @0 of the law's bank $LBANK5 (9k_law5.wat); loff @4 of
;;   $LW5; argmin @12 of $XW5; row 7 @448 of $TERM5; $ZROW5; $JROW5; the work area $YWORK5 (9q_fit5y.wat). u_watch
;;   moves $R5 and side5 @648 of $HEAD0 and puts them back.
;;   Read but owned by others: the maps $YMAP5 (9r_map5u.wat) and $ZMAP5 (9u_map5u.wat), a head of 128 bytes each: the
;;   rows laid i32 @0, source i32 @4, then f64 from @8 on, q, the arm, the sine and the cosine of its half angle, the
;;   seat, the bending along x, y and z, C6, the cut @80, r_s @88 and b @96. A pair's row is 176 bytes and a triple's
;;   256: the sites O, H, H of each molecule, x, y, z each, in bohr, then a pair's energy in three parts, @144 solved,
;;   @152 the limit's, @160 the arms', or a triple's third: @216 the first word, @224 what CCSD adds to it, @232 the
;;   limit's, @240 the arms', @248 1.0 where the word @224 stands. The walls $XCON5; record 5 of $LBANK5, @1632;
;;   $JHEAD5, the head that y_fit read; n5 @640 of $HEAD0; $UGATH5 and $UPHI5 (9h_answer5.wat); $m_MO and $m_MH.
;;
;; THE WORK AREA, in bytes from $UWORK5, a square's row or column 248 f64. The regions marked * outlive the fit.
;;
;;   at        name  f64      holds
;;   0x000000  ZR    3072*248 the triples' rows, bare, then over their weights and scaled; u_watch keeps R5 here
;;   0x5D0000  NM    248*248  the normal matrix's lower half by columns
;;   0x648200  LF    248*248  its factor by columns, a ridge after another; the inverse forms a triangle here
;;   0x6C0400  LB    248*248  the factor of the pass's best ridge
;;   0x738600  GV    248      the right side
;;   0x738DC0  S     248      the scales
;;   0x739580  XV    248      the answer
;;   0x739D40  XB    248      the best ridge's
;;   0x73A500  YV    3072     the remainders
;;   0x740500  YS    3072     the same over their weights
;;   0x746500  SH    3072     the shells
;;   0x74C500  EV    3072     the errors in the fit
;;   0x752500  FV    3072     the errors left out
;;   0x758500  EB    3072     the best ridge's EV, and at 0x75E500 its FV, FB
;;   0x764500  KT    3072   * the last fit's errors left out of the triples, hartree
;;   0x76A500  KP    4096   * and of the pairs, times their weights
;;   0x772500  SK    248    * the last fit's scales
;;   0x772CC0  LT    3072     FB times the weights: what the next pass's weights come from
;;   0x778CC0  PG    12*248   twelve rows side by side under the factor
;;   0x77EA80  CN    1536     UCON5's bytes until the fit stands
;;   0x781A80  TN    512      UTAB5's bytes until the fit stands
;;   0x782A80  VS    248      a row, and past it the vectors W0, W1, W2 and UA, 248 each
;;   0x785200  LN    27       a map's head as $uf_lines lays it: w, kx, kz, one over the arm, the four powers of the
;;                            cloud, r_s squared, the charges @72, the bending @96, its mean, the dipole, C6', C9 @120
;;   0x785300  BO    81       three molecules, 216 bytes each: the seat and the hydrogens @0, the axes @72, the oxygen
;;                            and the hydrogens @144
;;   0x785600  ME    312      the three meetings, 832 bytes each: what a gathers of b @0 and b of a @320, the plain
;;                            fields @640 and @712, the way from b's seat to a's @784, b1 @808 and b2 @816
;;   0x786000  BT    45       the bending's work: the field, m0, two rounds of the field of dipoles, the moments
;;   0x786200  TV    6        small sums of a donation and of the field's switch; TU, 6, at 0x786240
;;   0x786280  PT    4        the four parts of a pair: the charges, the walls, the pull and the fields' own
;;   0x786300  KW    32       WU5's first 256 bytes while u_watch looks
;;
;; CALLS.     95b_nuclei3.wat's fingerprints, $m_fnv and $m_fnv_on, $m_zero, $m_copy (99_water5.wat). 9k_law5.wat:
;;            $l_exp, $l_law. 9q_fit5y.wat: $yf_weight, $yf_energy, $yf_contacts, $yf_monomials, $yf_words, $yf_mean,
;;            $yf_pairs, $yf_grid, $yf_closed, $yf_table. 9s_sum5.wat: $z_law, $z_row. 9w_seat5.wat: $j_weight,
;;            $j_seat, $j_row, $j_table. 9g_whole5.wat: $u_sites, $u_fields, $u_waves. 9h_answer5.wat: $u_gather,
;;            $u_table.
;; CALLED BY. 9q_fit5y.wat: $uf_left. 9p_poly5.wat and 9s_sum5.wat: $u_unlaid. The host.
;;
;; EXPORTS (GLOSSARY).
;;   u_fit         the numbers of law 6 from the two maps; 0, or -1
;;   u_law         lay a law of the bank by its number, the columns left out and its fingerprint; 0, or -1
;;   u_refused, u_reason   how many calls were refused, and the last one's code
;;   u_const       word k of the fit's constants
;;   u_number      number j of the near third
;;   u_hash        one fingerprint over the numbers, the constants, the digests and record 6
;;   u_left        how far off the fit is on a triple or a pair it was not shown
;;   u_pair, u_third   law 6's own reading of a row of a map
;;   u_watch       the present drop joins the watch
;;   u_doubt       how sure the watched drops' energy or push is
;;   u_gain        how much of the doubt one more triple takes away
;;   u_enter       that triple is counted as solved
;;
;; CERTIFIED. No integer and no rational is claimed. Bits are the referee's: each product and each sum has the
;;   grouping of fit5u.rs. A sum starts at +0.0 and takes its terms in rising order. Two lanes hold two whole sums.
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The place of a parenthesis; the order of a sum; a lane never holds a part
;;   of a sum. u_fit writes no region that a pass or a reading reads before every step stands. Law 6 is laid by u_law
;;   alone, and every other law of this module by z_law or y_law, which set stands to 0: a host that lays one by x_law
;;   or l_law while law 6 stands has its next scene refused by $j_bad (9w_seat5.wat).
;; CONSTANTS.
;;   1984, 1960, 1992   bytes of a row of 248, of the 245 numbers in it, and of a step along a square's diagonal.
;;   137, 58   the fewest pairs, one past the contacts' 136 numbers, and the fewest triples, one past fit5z's 57.
;;   13823     u_law's mask: l_law's 127, then 128, 256, 1024, 4096 and 8192.
;;   0.004     the spread of a frame each way, a part of one: the push is its energy's slope there.
;;   0x1.9f2280139a813p+10   1660.5390671738466 MPa in one kJ/mol a cubic angstrom.
;;   0.2, 10.0   the doubts, kJ/mol and MPa, that weigh the same in u_gain.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; a molecule and a charge's cloud (fit5u.rs, parts 1 to 3)

;; $uf_dot(a, b) -> f64: ((ax bx) + (ay by)) + (az bz) of two places in memory (referee `dot`). Reads them.
(func $uf_dot (param $a i32) (param $b i32) (result f64)
  (f64.add
    (f64.add (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b)))
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
    (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $uf_less(a, b, to): the place a less the place b, three f64 at to (referee `less`). No result.
(func $uf_less (param $a i32) (param $b i32) (param $to i32)
  (v128.store offset=0 (local.get $to)
    (f64x2.sub (v128.load offset=0 (local.get $a)) (v128.load offset=0 (local.get $b))))
  (f64.store offset=16 (local.get $to)
    (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $uf_lines(h): WHAT THE LINES READ OF A HEAD, into LN: the header lists its words (referee `Lines::new`).
;;   h: a map's head. No result. Reads it. Writes LN.
(func $uf_lines (param $h i32)
  (local $l i32) (local $two f64) (local $i f64) (local $ii f64) (local $iii f64) (local $bend f64) (local $mu f64)
  (local $c6 f64)
  (local.set $l (i32.add (global.get $UWORK5) (i32.const 0x785200)))  ;; LN
  (local.set $two (f64.mul (f64.const 2.0) (f64.load offset=40 (local.get $h))))  ;; the arm
  (f64.store offset=0 (local.get $l)  ;; w
    (call $j_weight (f64.load offset=64 (local.get $h)) (f64.load offset=40 (local.get $h))
      (f64.load offset=56 (local.get $h))))
  (f64.store offset=8 (local.get $l)  ;; kx
    (f64.div (f64.const 1.0) (f64.mul (local.get $two) (f64.load offset=48 (local.get $h)))))
  (f64.store offset=16 (local.get $l)  ;; kz
    (f64.div (f64.const 1.0) (f64.mul (local.get $two) (f64.load offset=56 (local.get $h)))))
  (f64.store offset=24 (local.get $l) (f64.div (f64.const 1.0) (f64.load offset=40 (local.get $h))))  ;; ka
  ;; the small cloud's radius, one over it, its square, its third and its fifth power, and the radius's square
  (local.set $i (f64.div (f64.const 1.0) (f64.load offset=88 (local.get $h))))
  (local.set $ii (f64.mul (local.get $i) (local.get $i)))
  (local.set $iii (f64.mul (local.get $ii) (local.get $i)))
  (f64.store offset=32 (local.get $l) (local.get $i))
  (f64.store offset=40 (local.get $l) (local.get $ii))
  (f64.store offset=48 (local.get $l) (local.get $iii))
  (f64.store offset=56 (local.get $l) (f64.mul (local.get $iii) (local.get $ii)))
  (f64.store offset=64 (local.get $l)
    (f64.mul (f64.load offset=88 (local.get $h)) (f64.load offset=88 (local.get $h))))
  ;; the three charges
  (f64.store offset=72 (local.get $l) (f64.neg (f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $h)))))
  (f64.store offset=80 (local.get $l) (f64.load offset=8 (local.get $h)))
  (f64.store offset=88 (local.get $l) (f64.load offset=8 (local.get $h)))
  ;; the bending along x, y and z, its mean, the dipole, C6' and C9
  (call $m_copy (i32.add (local.get $l) (i32.const 96)) (i32.add (local.get $h) (i32.const 16)) (i32.const 24))
  (local.set $bend
    (f64.div
      (f64.add (f64.add (f64.load offset=16 (local.get $h)) (f64.load offset=24 (local.get $h)))
        (f64.load offset=32 (local.get $h)))
      (f64.const 3.0)))
  (local.set $mu
    (f64.mul (f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $h)))
      (f64.sub (f64.mul (f64.load offset=40 (local.get $h)) (f64.load offset=56 (local.get $h)))
        (f64.load offset=64 (local.get $h)))))
  (local.set $c6
    (f64.sub (f64.load offset=72 (local.get $h))
      (f64.mul (f64.mul (f64.mul (f64.const 2.0) (local.get $bend)) (local.get $mu)) (local.get $mu))))
  (f64.store offset=120 (local.get $l) (local.get $bend))
  (f64.store offset=128 (local.get $l) (local.get $mu))
  (f64.store offset=136 (local.get $l) (local.get $c6))
  (f64.store offset=144 (local.get $l) (f64.mul (f64.mul (f64.const 0.75) (local.get $bend)) (local.get $c6))))

;; $uf_body(m, to): A MOLECULE: its sites, the places of its charges, its axes x, y and z (referee `body`).
;;   m: nine f64, O, H1, H2. to: where the 27 f64 go: the sites @0, the charges' places @72, the axes @144. No result.
;;   Reads LN.
(func $uf_body (param $m i32) (param $to i32)
  (local $c i32) (local $a i32) (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $z0 f64) (local $z1 f64)
  (local $z2 f64) (local $l i32)
  (local.set $l (i32.add (global.get $UWORK5) (i32.const 0x785200)))  ;; LN
  (call $m_copy (local.get $to) (local.get $m) (i32.const 72))
  (call $j_seat (local.get $m) (f64.load offset=0 (local.get $l)) (i32.add (local.get $to) (i32.const 72)))
  (call $m_copy (i32.add (local.get $to) (i32.const 96)) (i32.add (local.get $m) (i32.const 24)) (i32.const 48))
  ;; one pass: component c / 8 of z and of x
  (loop $part
    (local.set $a (i32.add (local.get $m) (local.get $c)))
    (f64.store offset=192 (i32.add (local.get $to) (local.get $c))
      (f64.mul (f64.load offset=16 (local.get $l))  ;; kz
        (f64.sub (f64.add (f64.load offset=24 (local.get $a)) (f64.load offset=48 (local.get $a)))
          (f64.mul (f64.const 2.0) (f64.load offset=0 (local.get $a))))))
    (f64.store offset=144 (i32.add (local.get $to) (local.get $c))
      (f64.mul (f64.load offset=8 (local.get $l))  ;; kx
        (f64.sub (f64.load offset=24 (local.get $a)) (f64.load offset=48 (local.get $a)))))
    (local.set $c (i32.add (local.get $c) (i32.const 8)))
    (br_if $part (i32.lt_u (local.get $c) (i32.const 24))))
  ;; y = z cross x
  (local.set $x0 (f64.load offset=144 (local.get $to)))
  (local.set $x1 (f64.load offset=152 (local.get $to)))
  (local.set $x2 (f64.load offset=160 (local.get $to)))
  (local.set $z0 (f64.load offset=192 (local.get $to)))
  (local.set $z1 (f64.load offset=200 (local.get $to)))
  (local.set $z2 (f64.load offset=208 (local.get $to)))
  (f64.store offset=168 (local.get $to)
    (f64.sub (f64.mul (local.get $z1) (local.get $x2)) (f64.mul (local.get $z2) (local.get $x1))))
  (f64.store offset=176 (local.get $to)
    (f64.sub (f64.mul (local.get $z2) (local.get $x0)) (f64.mul (local.get $z0) (local.get $x2))))
  (f64.store offset=184 (local.get $to)
    (f64.sub (f64.mul (local.get $z0) (local.get $x1)) (f64.mul (local.get $z1) (local.get $x0)))))

;; $uf_cloud(r2) -> v128: b1 and b2 of a charge at the square r2 of a length, b1 in lane 0 (referee `Lines::cloud`).
;;   The small cloud's under its radius, the point's outside. Reads LN.
(func $uf_cloud (param $r2 f64) (result v128)
  (local $l i32) (local $u f64) (local $b f64)
  (local.set $l (i32.add (global.get $UWORK5) (i32.const 0x785200)))  ;; LN
  (if (f64.lt (local.get $r2) (f64.load offset=64 (local.get $l)))
    (then
      (local.set $u (f64.mul (local.get $r2) (f64.load offset=40 (local.get $l))))
      (return
        (f64x2.replace_lane 1
          (f64x2.splat
            (f64.mul (f64.load offset=48 (local.get $l))
              (f64.sub (f64.const 4.375)
                (f64.mul (local.get $u) (f64.sub (f64.const 5.25) (f64.mul (local.get $u) (f64.const 1.875)))))))
          (f64.mul (f64.load offset=56 (local.get $l))
            (f64.sub (f64.const 10.5) (f64.mul (local.get $u) (f64.const 7.5))))))))
  (local.set $u (f64.div (f64.const 1.0) (local.get $r2)))
  (local.set $b (f64.mul (local.get $u) (f64.sqrt (local.get $u))))
  (f64x2.replace_lane 1 (f64x2.splat (local.get $b))
    (f64.mul (f64.mul (f64.const 3.0) (local.get $b)) (local.get $u))))

;; $r_cloud(r2): $uf_cloud at the dipoles' own radius, f64 @376 of WU5, 0.0 for the charges'.
(func $r_cloud (param $r2 f64) (result v128)
  (local $l i32) (local $u f64) (local $b f64)
  (local.set $u (f64.load offset=376 (global.get $WU5)))
  (if (f64.eq (local.get $u) (f64.const 0.0)) (then (return (call $uf_cloud (local.get $r2)))))
  (local.set $l (i32.sub (global.get $WU5) (i32.const 0)))
  (local.set $b (f64.div (f64.const 1.0) (local.get $u)))
  (f64.store offset=392 (local.get $l) (f64.mul (local.get $b) (local.get $b)))
  (f64.store offset=400 (local.get $l) (f64.mul (f64.mul (local.get $b) (local.get $b)) (local.get $b)))
  (f64.store offset=408 (local.get $l) (f64.mul (f64.load offset=400 (local.get $l)) (f64.load offset=392 (local.get $l))))
  (f64.store offset=416 (local.get $l) (f64.mul (local.get $u) (local.get $u)))
  (if (f64.lt (local.get $r2) (f64.load offset=416 (local.get $l)))
    (then
      (local.set $u (f64.mul (local.get $r2) (f64.load offset=392 (local.get $l))))
      (return
        (f64x2.replace_lane 1
          (f64x2.splat
            (f64.mul (f64.load offset=400 (local.get $l))
              (f64.sub (f64.const 4.375)
                (f64.mul (local.get $u) (f64.sub (f64.const 5.25) (f64.mul (local.get $u) (f64.const 1.875)))))))
          (f64.mul (f64.load offset=408 (local.get $l))
            (f64.sub (f64.const 10.5) (f64.mul (local.get $u) (f64.const 7.5))))))))
  (local.set $u (f64.div (f64.const 1.0) (local.get $r2)))
  (local.set $b (f64.mul (local.get $u) (f64.sqrt (local.get $u))))
  (f64x2.replace_lane 1 (f64x2.splat (local.get $b))
    (f64.mul (f64.mul (f64.const 3.0) (local.get $b)) (local.get $u))))

;; $uf_potential(r2) -> f64: the potential of a charge of one at the square r2 of a length (referee
;; `Lines::potential`). Reads LN.
(func $uf_potential (param $r2 f64) (result f64)
  (local $l i32) (local $u f64)
  (local.set $l (i32.add (global.get $UWORK5) (i32.const 0x785200)))  ;; LN
  (if (f64.lt (local.get $r2) (f64.load offset=64 (local.get $l)))
    (then
      (local.set $u (f64.mul (local.get $r2) (f64.load offset=40 (local.get $l))))
      (return
        (f64.mul (f64.load offset=32 (local.get $l))
          (f64.sub (f64.const 2.1875)
            (f64.mul (local.get $u)
              (f64.sub (f64.const 2.1875)
                (f64.mul (local.get $u)
                  (f64.sub (f64.const 1.3125) (f64.mul (local.get $u) (f64.const 0.3125)))))))))))
  (f64.sqrt (f64.div (f64.const 1.0) (local.get $r2))))

;; $uf_plain(a, b, to): THE PLAIN FIELD of b's three charges at a's three places (referee `plain`): f = f + ((Q b1)
;; d), the charges rising.
;;   a, b: two molecules as $uf_body lays them. to: nine f64, a place after a place. No result. Reads LN. Writes TV.
(func $uf_plain (param $a i32) (param $b i32) (param $to i32)
  (local $s i32) (local $t i32) (local $d i32) (local $k f64) (local $x f64) (local $y f64) (local $z f64)
  (local.set $d (i32.add (global.get $UWORK5) (i32.const 0x786200)))  ;; TV
  ;; one pass: place s / 24 of a
  (loop $place
    (local.set $x (f64.const 0.0))
    (local.set $y (f64.const 0.0))
    (local.set $z (f64.const 0.0))
    (local.set $t (i32.const 0))
    ;; one pass: charge t / 24 of b
    (loop $charge
      (call $uf_less (i32.add (i32.add (local.get $a) (i32.const 72)) (local.get $s))
        (i32.add (i32.add (local.get $b) (i32.const 72)) (local.get $t)) (local.get $d))
      (local.set $k
        (f64.mul
          ;; LQ
          (f64.load offset=0
            (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785248)) (i32.div_u (local.get $t) (i32.const 3))))
          (f64x2.extract_lane 0 (call $uf_cloud (call $uf_dot (local.get $d) (local.get $d))))))
      (local.set $x (f64.add (local.get $x) (f64.mul (local.get $k) (f64.load offset=0 (local.get $d)))))
      (local.set $y (f64.add (local.get $y) (f64.mul (local.get $k) (f64.load offset=8 (local.get $d)))))
      (local.set $z (f64.add (local.get $z) (f64.mul (local.get $k) (f64.load offset=16 (local.get $d)))))
      (local.set $t (i32.add (local.get $t) (i32.const 24)))
      (br_if $charge (i32.lt_u (local.get $t) (i32.const 72))))
    (f64.store offset=0 (i32.add (local.get $to) (local.get $s)) (local.get $x))
    (f64.store offset=8 (i32.add (local.get $to) (local.get $s)) (local.get $y))
    (f64.store offset=16 (i32.add (local.get $to) (local.get $s)) (local.get $z))
    (local.set $s (i32.add (local.get $s) (i32.const 24)))
    (br_if $place (i32.lt_u (local.get $s) (i32.const 72)))))

;; ---------------------------------------------------------------------------------------------
;; what a molecule gathers of one other (fit5u.rs, part 4)

;; $uf_switch(r, on) -> f64: 1.0 to on, 0.0 from on + 2 bohr, and between them 1 - ((k t) ((10 - (15 t)) + (6 k))), t
;; = (r - on) / 2, k = t t (referee `switch`). Reads and writes nothing.
(func $uf_switch (param $r f64) (param $on f64) (result f64)
  (local $t f64) (local $k f64)
  (local.set $t (f64.mul (f64.sub (local.get $r) (local.get $on)) (f64.const 0.5)))
  (if (f64.lt (local.get $t) (f64.const 0.0)) (then (local.set $t (f64.const 0.0))))
  (if (f64.gt (local.get $t) (f64.const 1.0)) (then (local.set $t (f64.const 1.0))))
  (local.set $k (f64.mul (local.get $t) (local.get $t)))
  (f64.sub (f64.const 1.0)
    (f64.mul (f64.mul (local.get $k) (local.get $t))
      (f64.add (f64.sub (f64.const 10.0) (f64.mul (f64.const 15.0) (local.get $t)))
        (f64.mul (f64.const 6.0) (local.get $k))))))

;; $uf_join(p, x): the f64 at p gains x. No result.
(func $uf_join (param $p i32) (param $x f64)
  (f64.store offset=0 (local.get $p) (f64.add (f64.load offset=0 (local.get $p)) (local.get $x))))

;; $uf_give(a, b, va, vb): THE TWO HYDROGENS OF a AT THE OXYGEN OF b, those under 8 bohr (referee `give`): into va the
;; giver's words 0, 1, 2, 16, 17, 18, 29 and 37, into vb the taker's 3 to 8, 19, 20, 21, 28, 30, 31 and 36.
;;   a, b: two molecules. va, vb: 40 f64 each. No result. Reads LN. Writes TV.
;; Must not break: hydrogen 1 first; hydrogen 2 has the sign -1 in the words that are a difference.
(func $uf_give (param $a i32) (param $b i32) (param $va i32) (param $vb i32)
  (local $h i32) (local $d i32) (local $sign f64) (local $len f64) (local $i f64) (local $s f64) (local $c f64)
  (local $x f64) (local $y f64) (local $p f64) (local $e f64) (local $sc f64) (local $sp f64) (local $sx f64)
  (local $sy f64)
  (local.set $d (i32.add (global.get $UWORK5) (i32.const 0x786200)))  ;; TV
  (local.set $sign (f64.const 1.0))
  (local.set $h (i32.add (local.get $a) (i32.const 24)))
  ;; one pass: the hydrogen at h
  (loop $hydrogen
    (call $uf_less (local.get $h) (local.get $b) (local.get $d))
    (local.set $len (f64.sqrt (call $uf_dot (local.get $d) (local.get $d))))
    (if (f64.lt (local.get $len) (f64.const 8.0))
      (then
        (local.set $i (f64.div (f64.const 1.0) (local.get $len)))
        (f64.store offset=0 (local.get $d) (f64.mul (f64.load offset=0 (local.get $d)) (local.get $i)))
        (f64.store offset=8 (local.get $d) (f64.mul (f64.load offset=8 (local.get $d)) (local.get $i)))
        (f64.store offset=16 (local.get $d) (f64.mul (f64.load offset=16 (local.get $d)) (local.get $i)))
        (local.set $s
          (f64.mul (call $uf_switch (local.get $len) (f64.const 6.0)) (call $l_exp (f64.neg (local.get $len)))))
        ;; the giver's arm at 24 past the line
        (call $uf_less (local.get $h) (local.get $a) (i32.add (local.get $d) (i32.const 24)))
        ;; LK
        (f64.store offset=24
          (local.get $d)
          (f64.mul
            (f64.load offset=24 (local.get $d))
            (f64.load offset=0 (i32.add (global.get $UWORK5) (i32.const 0x785218)))))
        ;; LK
        (f64.store offset=32
          (local.get $d)
          (f64.mul
            (f64.load offset=32 (local.get $d))
            (f64.load offset=0 (i32.add (global.get $UWORK5) (i32.const 0x785218)))))
        ;; LK
        (f64.store offset=40
          (local.get $d)
          (f64.mul
            (f64.load offset=40 (local.get $d))
            (f64.load offset=0 (i32.add (global.get $UWORK5) (i32.const 0x785218)))))
        (local.set $c (f64.neg (call $uf_dot (local.get $d) (i32.add (local.get $d) (i32.const 24)))))
        (local.set $x (call $uf_dot (local.get $d) (i32.add (local.get $b) (i32.const 144))))
        (local.set $y (call $uf_dot (local.get $d) (i32.add (local.get $b) (i32.const 168))))
        (local.set $p (call $uf_dot (local.get $d) (i32.add (local.get $b) (i32.const 192))))
        (local.set $e (f64.neg (call $uf_dot (local.get $d) (i32.add (local.get $a) (i32.const 168)))))
        (local.set $sc (f64.mul (local.get $s) (local.get $c)))
        (local.set $sp (f64.mul (local.get $s) (local.get $p)))
        (local.set $e (f64.mul (local.get $s) (local.get $e)))
        ;; the giver's
        (call $uf_join (local.get $va) (local.get $s))
        (call $uf_join (i32.add (local.get $va) (i32.const 8)) (local.get $sc))
        (call $uf_join (i32.add (local.get $va) (i32.const 16)) (local.get $sp))
        (call $uf_join (i32.add (local.get $va) (i32.const 128)) (f64.mul (local.get $sign) (local.get $s)))
        (call $uf_join (i32.add (local.get $va) (i32.const 136)) (f64.mul (local.get $sign) (local.get $sc)))
        (call $uf_join (i32.add (local.get $va) (i32.const 144)) (f64.mul (local.get $sign) (local.get $sp)))
        (call $uf_join (i32.add (local.get $va) (i32.const 232)) (local.get $e))
        (call $uf_join (i32.add (local.get $va) (i32.const 296)) (f64.mul (local.get $sign) (local.get $e)))
        ;; the taker's
        (local.set $sx (f64.mul (local.get $s) (local.get $x)))
        (local.set $sy (f64.mul (local.get $s) (local.get $y)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 24)) (local.get $s))
        (call $uf_join (i32.add (local.get $vb) (i32.const 32)) (local.get $sc))
        (call $uf_join (i32.add (local.get $vb) (i32.const 40)) (local.get $sp))
        (call $uf_join (i32.add (local.get $vb) (i32.const 48)) (f64.mul (local.get $sp) (local.get $p)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 56)) (f64.mul (local.get $sx) (local.get $x)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 64)) (f64.mul (local.get $sc) (local.get $p)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 152)) (local.get $sx))
        (call $uf_join (i32.add (local.get $vb) (i32.const 160)) (f64.mul (local.get $sx) (local.get $p)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 168)) (f64.mul (local.get $sx) (local.get $c)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 224)) (local.get $sy))
        (call $uf_join (i32.add (local.get $vb) (i32.const 240)) (f64.mul (local.get $sy) (local.get $p)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 248)) (f64.mul (local.get $sy) (local.get $c)))
        (call $uf_join (i32.add (local.get $vb) (i32.const 288)) (f64.mul (local.get $sx) (local.get $y)))))
    (local.set $sign (f64.neg (local.get $sign)))
    (local.set $h (i32.add (local.get $h) (i32.const 24)))
    (br_if $hydrogen (i32.lt_u (local.get $h) (i32.add (local.get $a) (i32.const 72))))))

;; $uf_stand(a, u, h, w, v): WHERE THE PARTNER'S OXYGEN STANDS (referee `stand`): the words 9 to 12, 22, 23, 32, 33
;; and 38 of v.
;;   a: a molecule. u: the unit line from its oxygen to the partner's. h, w: the two weights. No result.
(func $uf_stand (param $a i32) (param $u i32) (param $h f64) (param $w f64) (param $v i32)
  (local $x f64) (local $y f64) (local $z f64) (local $wx f64) (local $wy f64) (local $wz f64)
  (local.set $x (call $uf_dot (local.get $u) (i32.add (local.get $a) (i32.const 144))))
  (local.set $y (call $uf_dot (local.get $u) (i32.add (local.get $a) (i32.const 168))))
  (local.set $z (call $uf_dot (local.get $u) (i32.add (local.get $a) (i32.const 192))))
  (local.set $wx (f64.mul (local.get $w) (local.get $x)))
  (local.set $wy (f64.mul (local.get $w) (local.get $y)))
  (local.set $wz (f64.mul (local.get $w) (local.get $z)))
  (f64.store offset=72 (local.get $v) (local.get $h))
  (f64.store offset=80 (local.get $v) (local.get $wz))
  (f64.store offset=88 (local.get $v) (f64.mul (local.get $wz) (local.get $z)))
  (f64.store offset=96 (local.get $v) (f64.mul (local.get $wx) (local.get $x)))
  (f64.store offset=176 (local.get $v) (local.get $wx))
  (f64.store offset=184 (local.get $v) (f64.mul (local.get $wx) (local.get $z)))
  (f64.store offset=256 (local.get $v) (local.get $wy))
  (f64.store offset=264 (local.get $v) (f64.mul (local.get $wy) (local.get $z)))
  (f64.store offset=304 (local.get $v) (f64.mul (local.get $wx) (local.get $y))))

;; $uf_tell(a, f, v): THE FIELD AT THE THREE PLACES ON THE AXES (referee `tell`): the words 13 to 15, 24 to 26, 34, 35
;; and 39 of v.
;;   a: a molecule. f: nine f64, the seat's field, then the hydrogens'. No result.
(func $uf_tell (param $a i32) (param $f i32) (param $v i32)
  (local $x i32) (local $y i32) (local $z i32) (local $p i32) (local $m i32) (local $o f64) (local $s f64)
  (local $t f64)
  (local.set $x (i32.add (local.get $a) (i32.const 144)))
  (local.set $y (i32.add (local.get $a) (i32.const 168)))
  (local.set $z (i32.add (local.get $a) (i32.const 192)))
  (local.set $p (i32.add (local.get $f) (i32.const 24)))
  (local.set $m (i32.add (local.get $f) (i32.const 48)))
  ;; along z
  (local.set $o (call $uf_dot (local.get $f) (local.get $z)))
  (local.set $s (call $uf_dot (local.get $p) (local.get $z)))
  (local.set $t (call $uf_dot (local.get $m) (local.get $z)))
  (f64.store offset=104 (local.get $v) (local.get $o))
  (f64.store offset=112 (local.get $v)
    (f64.sub (f64.add (local.get $s) (local.get $t)) (f64.mul (f64.const 2.0) (local.get $o))))
  (f64.store offset=208 (local.get $v) (f64.sub (local.get $s) (local.get $t)))
  ;; along x
  (local.set $o (call $uf_dot (local.get $f) (local.get $x)))
  (local.set $s (call $uf_dot (local.get $p) (local.get $x)))
  (local.set $t (call $uf_dot (local.get $m) (local.get $x)))
  (f64.store offset=120 (local.get $v) (f64.sub (local.get $s) (local.get $t)))
  (f64.store offset=192 (local.get $v) (local.get $o))
  (f64.store offset=200 (local.get $v)
    (f64.sub (f64.add (local.get $s) (local.get $t)) (f64.mul (f64.const 2.0) (local.get $o))))
  ;; along y
  (local.set $o (call $uf_dot (local.get $f) (local.get $y)))
  (local.set $s (call $uf_dot (local.get $p) (local.get $y)))
  (local.set $t (call $uf_dot (local.get $m) (local.get $y)))
  (f64.store offset=272 (local.get $v) (local.get $o))
  (f64.store offset=280 (local.get $v)
    (f64.sub (f64.add (local.get $s) (local.get $t)) (f64.mul (f64.const 2.0) (local.get $o))))
  (f64.store offset=312 (local.get $v) (f64.sub (local.get $s) (local.get $t))))

;; $uf_met(a, b, to): TWO MOLECULES MET (referee `met`): what a gathers of b and what b gathers of a, contacts and
;; plain field; the field at the three places of each; the line from b's seat to a's with its b1 and b2.
;;   a, b: two molecules. to: 832 bytes, which the header lists as a record of ME. No result. Reads LN. Writes TV, TU.
(func $uf_met (param $a i32) (param $b i32) (param $to i32)
  (local $d i32) (local $u i32) (local $r f64) (local $i f64) (local $sw f64) (local $m f64) (local $h f64)
  (local $w f64)
  (call $m_zero (local.get $to) (i32.const 640))
  (call $uf_give (local.get $a) (local.get $b) (local.get $to) (i32.add (local.get $to) (i32.const 320)))
  (call $uf_give (local.get $b) (local.get $a) (i32.add (local.get $to) (i32.const 320)) (local.get $to))
  ;; the two oxygens
  (local.set $d (i32.add (global.get $UWORK5) (i32.const 0x786200)))  ;; TV
  (local.set $u (i32.add (global.get $UWORK5) (i32.const 0x786240)))  ;; TU
  (call $uf_less (local.get $b) (local.get $a) (local.get $d))
  (local.set $r (f64.sqrt (call $uf_dot (local.get $d) (local.get $d))))
  (if (f64.lt (local.get $r) (f64.const 10.0))
    (then
      (local.set $i (f64.div (f64.const 1.0) (local.get $r)))
      ;; the unit line at 0 of TU, and its other way at 24
      (f64.store offset=0 (local.get $u) (f64.mul (f64.load offset=0 (local.get $d)) (local.get $i)))
      (f64.store offset=8 (local.get $u) (f64.mul (f64.load offset=8 (local.get $d)) (local.get $i)))
      (f64.store offset=16 (local.get $u) (f64.mul (f64.load offset=16 (local.get $d)) (local.get $i)))
      (f64.store offset=24 (local.get $u) (f64.neg (f64.load offset=0 (local.get $u))))
      (f64.store offset=32 (local.get $u) (f64.neg (f64.load offset=8 (local.get $u))))
      (f64.store offset=40 (local.get $u) (f64.neg (f64.load offset=16 (local.get $u))))
      (local.set $sw (call $uf_switch (local.get $r) (f64.const 8.0)))
      (local.set $m (f64.sub (local.get $r) (f64.const 5.0)))
      (local.set $h
        (f64.mul (local.get $sw) (call $l_exp (f64.neg (f64.mul (f64.const 1.4) (local.get $m))))))
      (local.set $w (f64.mul (local.get $sw) (call $l_exp (f64.neg (local.get $m)))))
      (call $uf_stand (local.get $a) (local.get $u) (local.get $h) (local.get $w) (local.get $to))
      (call $uf_stand (local.get $b) (i32.add (local.get $u) (i32.const 24)) (local.get $h) (local.get $w)
        (i32.add (local.get $to) (i32.const 320)))))
  ;; the fields
  (call $uf_plain (local.get $a) (local.get $b) (i32.add (local.get $to) (i32.const 640)))
  (call $uf_plain (local.get $b) (local.get $a) (i32.add (local.get $to) (i32.const 712)))
  (call $uf_tell (local.get $a) (i32.add (local.get $to) (i32.const 640)) (local.get $to))
  (call $uf_tell (local.get $b) (i32.add (local.get $to) (i32.const 712)) (i32.add (local.get $to) (i32.const 320)))
  ;; the seats' line
  (local.set $d (i32.add (local.get $to) (i32.const 784)))
  (call $uf_less (i32.add (local.get $a) (i32.const 72)) (i32.add (local.get $b) (i32.const 72)) (local.get $d))
  (v128.store offset=24 (local.get $d) (call $r_cloud (call $uf_dot (local.get $d) (local.get $d)))))

;; $uf_meet(row, n): the n molecules of a map's row into BO, and their pairs, one for two and three for three, (0, 1),
;; (0, 2) and (1, 2), into ME (referee `triple`, `parts`).
;;   row: nine f64 a molecule. n: 2 or 3. No result. Reads LN.
(func $uf_meet (param $row i32) (param $n i32)
  (local $k i32) (local $most i32)
  ;; one pass: molecule k
  (loop $molecule
    (call $uf_body (i32.add (local.get $row) (i32.mul (local.get $k) (i32.const 72)))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.mul (local.get $k) (i32.const 216))))  ;; BO
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $molecule (i32.lt_u (local.get $k) (local.get $n))))
  (local.set $k (i32.const 0))
  (local.set $most (select (i32.const 3) (i32.const 1) (i32.eq (local.get $n) (i32.const 3))))
  ;; one pass: pair k, of the molecules k / 2 and (k + 3) / 2
  (loop $pair
    (call $uf_met
      ;; BO
      (i32.add
        (i32.add (global.get $UWORK5) (i32.const 0x785300))
        (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 216)))
      ;; BO
      (i32.add
        (i32.add (global.get $UWORK5) (i32.const 0x785300))
        (i32.mul (i32.shr_u (i32.add (local.get $k) (i32.const 3)) (i32.const 1)) (i32.const 216)))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.mul (local.get $k) (i32.const 832))))  ;; ME
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $pair (i32.lt_u (local.get $k) (local.get $most)))))

;; ---------------------------------------------------------------------------------------------
;; the bending (fit5u.rs, part 5)

;; $uf_bend(m, v, to): HOW A MOLECULE BENDS in the field v (referee `bend`): the sum over the axes x, y, z from 0.0 of
;; (alpha (v e)) e.
;;   m: a molecule. v: three f64. to: where the three go. No result. Reads LN's bending.
(func $uf_bend (param $m i32) (param $v i32) (param $to i32)
  (local $k i32) (local $e i32) (local $t f64) (local $x f64) (local $y f64) (local $z f64)
  ;; one pass: axis k / 8
  (loop $axis
    (local.set $e (i32.add (i32.add (local.get $m) (i32.const 144)) (i32.mul (local.get $k) (i32.const 3))))
    (local.set $t
      ;; LA
      (f64.mul
        (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785260)) (local.get $k)))
        (call $uf_dot (local.get $v) (local.get $e))))
    (local.set $x (f64.add (local.get $x) (f64.mul (local.get $t) (f64.load offset=0 (local.get $e)))))
    (local.set $y (f64.add (local.get $y) (f64.mul (local.get $t) (f64.load offset=8 (local.get $e)))))
    (local.set $z (f64.add (local.get $z) (f64.mul (local.get $t) (f64.load offset=16 (local.get $e)))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $axis (i32.lt_u (local.get $k) (i32.const 24))))
  (f64.store offset=0 (local.get $to) (local.get $x))
  (f64.store offset=8 (local.get $to) (local.get $y))
  (f64.store offset=16 (local.get $to) (local.get $z)))

;; $uf_push(g, m, d, b1, b2): the field at one seat of a bent one, g = g + ((e d) - (b1 m)), e = b2 (m d) (referee
;; `bent`).
;;   g: three f64 that gain it. m: the bent seat's three. d: the line. No result.
(func $uf_push (param $g i32) (param $m i32) (param $d i32) (param $b1 f64) (param $b2 f64)
  (local $e f64)
  (local.set $e (f64.mul (local.get $b2) (call $uf_dot (local.get $m) (local.get $d))))
  (call $uf_join (local.get $g)
    (f64.sub (f64.mul (local.get $e) (f64.load offset=0 (local.get $d)))
      (f64.mul (local.get $b1) (f64.load offset=0 (local.get $m)))))
  (call $uf_join (i32.add (local.get $g) (i32.const 8))
    (f64.sub (f64.mul (local.get $e) (f64.load offset=8 (local.get $d)))
      (f64.mul (local.get $b1) (f64.load offset=8 (local.get $m)))))
  (call $uf_join (i32.add (local.get $g) (i32.const 16))
    (f64.sub (f64.mul (local.get $e) (f64.load offset=16 (local.get $d)))
      (f64.mul (local.get $b1) (f64.load offset=16 (local.get $m))))))

;; $uf_bent(n, from, end) -> f64: THE BENDING'S ENERGY of n molecules that the pairs from to end - 1 join, two rounds,
;; hartree (referee `bent`): minus half the sum over the molecules of ((F m0) + (m0 G0)) + (m0 G1).
;;   n: the molecules of BO, 2 or 3. from, end: places in ME. Result: hartree. Writes BT: the fields F @0, m0 @72, G0
;;   @144, G1 @216 and what bends now @288, three molecules each.
;; Must not break: the pairs rise in every sum; both ends of a pair take what stood before it.
(func $uf_bent (param $n i32) (param $from i32) (param $end i32) (result f64)
  (local $t i32) (local $k i32) (local $i i32) (local $j i32) (local $p i32) (local $g i32) (local $c i32)
  (local $b1 f64) (local $b2 f64) (local $e f64)
  (if (i32.load offset=256 (global.get $WU5))
    (then (return (call $r_bent (local.get $n) (local.get $from) (local.get $end)))))
  (local.set $t (i32.add (global.get $UWORK5) (i32.const 0x786000)))  ;; BT
  (call $m_zero (local.get $t) (i32.const 288))
  (local.set $k (local.get $from))
  ;; one pass: pair k, the seats' fields
  (loop $pair
    ;; ME
    (local.set $p
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.mul (local.get $k) (i32.const 832))))
    (local.set $i (i32.add (local.get $t) (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 24))))
    (local.set $j
      (i32.add (local.get $t)
        (i32.mul (i32.shr_u (i32.add (local.get $k) (i32.const 3)) (i32.const 1)) (i32.const 24))))
    (local.set $c (i32.const 0))
    ;; one pass: component c / 8
    (loop $part
      (call $uf_join (i32.add (local.get $i) (local.get $c))
        (f64.load offset=640 (i32.add (local.get $p) (local.get $c))))
      (call $uf_join (i32.add (local.get $j) (local.get $c))
        (f64.load offset=712 (i32.add (local.get $p) (local.get $c))))
      (local.set $c (i32.add (local.get $c) (i32.const 8)))
      (br_if $part (i32.lt_u (local.get $c) (i32.const 24))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $pair (i32.lt_u (local.get $k) (local.get $end))))
  ;; one pass: molecule i bends in it
  (local.set $i (i32.const 0))
  (loop $first
    (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
    ;; BO
    (call $uf_bend
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.mul (local.get $i) (i32.const 216)))
      (local.get $p)
      (i32.add (local.get $p) (i32.const 72)))
    (call $m_copy (i32.add (local.get $p) (i32.const 288)) (i32.add (local.get $p) (i32.const 72)) (i32.const 24))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $first (i32.lt_u (local.get $i) (local.get $n))))
  ;; one pass: a round, whose fields stand at g
  (local.set $g (i32.add (local.get $t) (i32.const 144)))
  (loop $round
    (local.set $k (local.get $from))
    ;; one pass: pair k
    (loop $pushed
      ;; ME
      (local.set $p
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.mul (local.get $k) (i32.const 832))))
      (local.set $b1 (f64.load offset=808 (local.get $p)))
      (local.set $b2 (f64.load offset=816 (local.get $p)))
      (local.set $p (i32.add (local.get $p) (i32.const 784)))
      (local.set $i (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 24)))
      (local.set $j (i32.mul (i32.shr_u (i32.add (local.get $k) (i32.const 3)) (i32.const 1)) (i32.const 24)))
      (call $uf_push (i32.add (local.get $g) (local.get $i))
        (i32.add (i32.add (local.get $t) (i32.const 288)) (local.get $j)) (local.get $p) (local.get $b1)
        (local.get $b2))
      (call $uf_push (i32.add (local.get $g) (local.get $j))
        (i32.add (i32.add (local.get $t) (i32.const 288)) (local.get $i)) (local.get $p) (local.get $b1)
        (local.get $b2))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $pushed (i32.lt_u (local.get $k) (local.get $end))))
    ;; one pass: molecule i bends in the round's field
    (local.set $i (i32.const 0))
    (loop $again
      ;; BO
      (call $uf_bend
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.mul (local.get $i) (i32.const 216)))
        (i32.add (local.get $g) (i32.mul (local.get $i) (i32.const 24)))
        (i32.add (i32.add (local.get $t) (i32.const 288)) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $again (i32.lt_u (local.get $i) (local.get $n))))
    (local.set $g (i32.add (local.get $g) (i32.const 72)))
    (br_if $round (i32.lt_u (local.get $g) (i32.add (local.get $t) (i32.const 288)))))
  ;; one pass: the energy of molecule i
  (local.set $i (i32.const 0))
  (loop $energy
    (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
    (local.set $g (i32.add (local.get $p) (i32.const 72)))
    (local.set $e
      (f64.add (local.get $e)
        (f64.add
          (f64.add (call $uf_dot (local.get $p) (local.get $g))
            (call $uf_dot (local.get $g) (i32.add (local.get $p) (i32.const 144))))
          (call $uf_dot (local.get $g) (i32.add (local.get $p) (i32.const 216))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $energy (i32.lt_u (local.get $i) (local.get $n))))
  (f64.neg (f64.mul (f64.const 0.5) (local.get $e))))

;; $r_bent(n, from, end): the same in K rounds with a weight each (the trial's words of WU5).
(func $r_bent (param $n i32) (param $from i32) (param $end i32) (result f64)
  (local $t i32) (local $k i32) (local $i i32) (local $j i32) (local $p i32) (local $g i32) (local $c i32)
  (local $b1 f64) (local $b2 f64) (local $e f64) (local $r i32) (local $o f64)
  (local.set $t (i32.add (global.get $UWORK5) (i32.const 0x786000)))  ;; BT
  (call $m_zero (local.get $t) (i32.const 288))
  (local.set $k (local.get $from))
  ;; one pass: pair k, the seats' fields
  (loop $pair
    ;; ME
    (local.set $p
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.mul (local.get $k) (i32.const 832))))
    (local.set $i (i32.add (local.get $t) (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 24))))
    (local.set $j
      (i32.add (local.get $t)
        (i32.mul (i32.shr_u (i32.add (local.get $k) (i32.const 3)) (i32.const 1)) (i32.const 24))))
    (local.set $c (i32.const 0))
    ;; one pass: component c / 8
    (loop $part
      (call $uf_join (i32.add (local.get $i) (local.get $c))
        (f64.load offset=640 (i32.add (local.get $p) (local.get $c))))
      (call $uf_join (i32.add (local.get $j) (local.get $c))
        (f64.load offset=712 (i32.add (local.get $p) (local.get $c))))
      (local.set $c (i32.add (local.get $c) (i32.const 8)))
      (br_if $part (i32.lt_u (local.get $c) (i32.const 24))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $pair (i32.lt_u (local.get $k) (local.get $end))))
  ;; one pass: molecule i bends in it
  (local.set $i (i32.const 0))
  (loop $first
    (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
    ;; BO
    (call $uf_bend
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.mul (local.get $i) (i32.const 216)))
      (local.get $p)
      (i32.add (local.get $p) (i32.const 72)))
    (call $m_copy (i32.add (local.get $p) (i32.const 288)) (i32.add (local.get $p) (i32.const 72)) (i32.const 24))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $first (i32.lt_u (local.get $i) (local.get $n))))
  ;; one pass: a round, whose fields stand at g
  ;; the energy of order 0, then a round: its field from 0.0 at g, and its order's m0 . G by its weight
  (local.set $g (i32.add (local.get $t) (i32.const 144)))
  (local.set $i (i32.const 0))
  (loop $order0
    (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
    (local.set $e (f64.add (local.get $e) (f64.mul (call $r_c (i32.const 0)) (call $uf_dot (local.get $p) (i32.add (local.get $p) (i32.const 72))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $order0 (i32.lt_u (local.get $i) (local.get $n))))
  (local.set $r (i32.const 1))
  (loop $round
    (call $m_zero (local.get $g) (i32.const 72))
    (local.set $k (local.get $from))
    ;; one pass: pair k
    (loop $pushed
      ;; ME
      (local.set $p
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.mul (local.get $k) (i32.const 832))))
      (local.set $b1 (f64.load offset=808 (local.get $p)))
      (local.set $b2 (f64.load offset=816 (local.get $p)))
      (local.set $p (i32.add (local.get $p) (i32.const 784)))
      (local.set $i (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 24)))
      (local.set $j (i32.mul (i32.shr_u (i32.add (local.get $k) (i32.const 3)) (i32.const 1)) (i32.const 24)))
      (call $uf_push (i32.add (local.get $g) (local.get $i))
        (i32.add (i32.add (local.get $t) (i32.const 288)) (local.get $j)) (local.get $p) (local.get $b1)
        (local.get $b2))
      (call $uf_push (i32.add (local.get $g) (local.get $j))
        (i32.add (i32.add (local.get $t) (i32.const 288)) (local.get $i)) (local.get $p) (local.get $b1)
        (local.get $b2))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $pushed (i32.lt_u (local.get $k) (local.get $end))))
    ;; one pass: molecule i bends in the round's field
    (local.set $i (i32.const 0))
    (loop $again
      ;; BO
      (call $uf_bend
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.mul (local.get $i) (i32.const 216)))
        (i32.add (local.get $g) (i32.mul (local.get $i) (i32.const 24)))
        (i32.add (i32.add (local.get $t) (i32.const 288)) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $again (i32.lt_u (local.get $i) (local.get $n))))
    (local.set $o (f64.const 0.0))
    (local.set $i (i32.const 0))
    (loop $energy
      (local.set $p (i32.add (local.get $t) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $o (f64.add (local.get $o) (call $uf_dot (i32.add (local.get $p) (i32.const 72)) (i32.add (local.get $p) (i32.const 144)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $energy (i32.lt_u (local.get $i) (local.get $n))))
    (local.set $e (f64.add (local.get $e) (f64.mul (call $r_c (local.get $r)) (local.get $o))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br_if $round (i32.le_u (local.get $r) (i32.load offset=256 (global.get $WU5)))))
  (f64.neg (f64.mul (f64.const 0.5) (local.get $e))))


;; $uf_bent_third() -> f64: the bending's third of the three molecules in BO, ((E - E01) - E02) - E12, hartree
;; (referee `triple`). Reads BO, ME, LN. Writes BT.
(func $uf_bent_third (result f64)
  (f64.sub
    (f64.sub
      (f64.sub (call $uf_bent (i32.const 3) (i32.const 0) (i32.const 3))
        (call $uf_bent (i32.const 3) (i32.const 0) (i32.const 1)))
      (call $uf_bent (i32.const 3) (i32.const 1) (i32.const 2)))
    (call $uf_bent (i32.const 3) (i32.const 2) (i32.const 3))))

;; ---------------------------------------------------------------------------------------------
;; a triple's row (fit5u.rs, part 6)

;; $uf_kind(q) -> i32: the bytes of kind q's words, 8 a word: its length @0 to 7, its contacts' count from bit 8, its
;; first place among the 40 from bit 16. The kinds are even, across, out and both.
(func $uf_kind (param $q i32) (result i32)
  (if (i32.eqz (local.get $q)) (then (return (i32.const 0x006880))))
  (if (i32.eq (local.get $q) (i32.const 1)) (then (return (i32.const 0x804058))))
  (select (i32.const 0xE03040) (i32.const 0x1201820) (i32.eq (local.get $q) (i32.const 2))))

;; $uf_product(m, n) -> f64: one column of a triple (referee `columns`): over the three molecules (t0 + t1) + t2, a
;; molecule's two lots x and y giving (x_m y_n) + (x_n y_m), and x_m y_m where m is n.
;;   m, n: the bytes of the two words in a lot. Reads ME: molecule 0's lots are the first of pairs 0 and 1, @0 and
;;   @832; molecule 1's the second of pair 0 and the first of pair 2, @320 and @1664; molecule 2's the second of pairs
;;   1 and 2, @1152 and @1984.
(func $uf_product (param $m i32) (param $n i32) (result f64)
  (local $t0 f64) (local $t1 f64) (local $t2 f64) (local $one i32)
  (local.set $one (i32.eq (local.get $m) (local.get $n)))
  (local.set $m (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (local.get $m)))  ;; ME
  (local.set $n (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (local.get $n)))  ;; ME
  (local.set $t0 (f64.mul (f64.load offset=0 (local.get $m)) (f64.load offset=832 (local.get $n))))
  (local.set $t1 (f64.mul (f64.load offset=320 (local.get $m)) (f64.load offset=1664 (local.get $n))))
  (local.set $t2 (f64.mul (f64.load offset=1152 (local.get $m)) (f64.load offset=1984 (local.get $n))))
  (if (i32.eqz (local.get $one))
    (then
      (local.set $t0
        (f64.add (local.get $t0)
          (f64.mul (f64.load offset=0 (local.get $n)) (f64.load offset=832 (local.get $m)))))
      (local.set $t1
        (f64.add (local.get $t1)
          (f64.mul (f64.load offset=320 (local.get $n)) (f64.load offset=1664 (local.get $m)))))
      (local.set $t2
        (f64.add (local.get $t2)
          (f64.mul (f64.load offset=1152 (local.get $n)) (f64.load offset=1984 (local.get $m)))))))
  (f64.add (f64.add (local.get $t0) (local.get $t1)) (local.get $t2)))

;; $uf_columns(v): THE 245 COLUMNS OF A TRIPLE and three words of 0.0 (referee `columns`): kind by kind, m rising and
;; within it n from m up; the first field word's square in the even, the across and the out kind has no column.
;;   v: where the 248 go. No result. Reads ME.
(func $uf_columns (param $v i32)
  (local $q i32) (local $k i32) (local $first i32) (local $corner i32) (local $m i32) (local $n i32) (local $end i32)
  ;; one pass: kind q
  (loop $kinds
    (local.set $k (call $uf_kind (local.get $q)))
    (local.set $first (i32.shr_u (local.get $k) (i32.const 16)))
    (local.set $end (i32.add (local.get $first) (i32.and (local.get $k) (i32.const 255))))
    (local.set $corner
      (select (i32.const -1)
        (i32.add (local.get $first) (i32.and (i32.shr_u (local.get $k) (i32.const 8)) (i32.const 255)))
        (i32.eq (local.get $q) (i32.const 3))))
    (local.set $m (local.get $first))
    ;; one pass: the word at m, and in it the word at n
    (loop $row
      (local.set $n (local.get $m))
      (loop $column
        (if (i32.eqz (i32.and (i32.eq (local.get $m) (local.get $corner)) (i32.eq (local.get $n) (local.get $m))))
          (then
            (f64.store offset=0 (local.get $v) (call $uf_product (local.get $m) (local.get $n)))
            (local.set $v (i32.add (local.get $v) (i32.const 8)))))
        (local.set $n (i32.add (local.get $n) (i32.const 8)))
        (br_if $column (i32.lt_u (local.get $n) (local.get $end))))
      (local.set $m (i32.add (local.get $m) (i32.const 8)))
      (br_if $row (i32.lt_u (local.get $m) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br_if $kinds (i32.lt_u (local.get $q) (i32.const 4))))
  (call $m_zero (local.get $v) (i32.const 24)))

;; $uf_shell(row) -> i32: a triple's shell, 0 to 6 (referee `shell`): how many of the edges 2.9, 3.2, 3.6, 4.0, 4.6
;; and 5.6 angstrom the middle one of its oxygens' three sides reaches.
;;   row: a row of the map. Reads it and record 5's unit of length.
(func $uf_shell (param $row i32) (result i32)
  (local $a f64) (local $b f64) (local $c f64) (local $lo f64) (local $hi f64)
  (local.set $a (call $yf_square (local.get $row) (i32.add (local.get $row) (i32.const 72))))
  (local.set $b (call $yf_square (local.get $row) (i32.add (local.get $row) (i32.const 144))))
  (local.set $c
    (call $yf_square (i32.add (local.get $row) (i32.const 72)) (i32.add (local.get $row) (i32.const 144))))
  (local.set $lo (select (local.get $a) (local.get $b) (f64.lt (local.get $a) (local.get $b))))
  (local.set $hi (select (local.get $b) (local.get $a) (f64.lt (local.get $a) (local.get $b))))
  (local.set $c
    (select (local.get $lo) (select (local.get $hi) (local.get $c) (f64.gt (local.get $c) (local.get $hi)))
      (f64.lt (local.get $c) (local.get $lo))))
  (local.set $c (f64.mul (f64.sqrt (local.get $c)) (f64.load offset=1672 (global.get $LBANK5))))  ;; unit_l
  (i32.add
    (i32.add
      (i32.add (f64.ge (local.get $c) (f64.const 2.9)) (f64.ge (local.get $c) (f64.const 3.2)))
      (i32.add (f64.ge (local.get $c) (f64.const 3.6)) (f64.ge (local.get $c) (f64.const 4.0))))
    (i32.add (f64.ge (local.get $c) (f64.const 4.6)) (f64.ge (local.get $c) (f64.const 5.6)))))

;; $uf_line(row) -> f64: a triple's line, hartree (referee `line3`): its first word, with CCSD's word where the flag
;; stands, then the limit's, then the arms'. row: a row of the map.
(func $uf_line (param $row i32) (result f64)
  (local $e f64)
  (local.set $e (f64.load offset=216 (local.get $row)))
  (if (i32.load offset=228 (local.get $row))
    (then (local.set $e (f64.add (local.get $e) (f64.load offset=232 (local.get $row))))))
  (f64.add (f64.add (local.get $e) (f64.load offset=240 (local.get $row))) (f64.load offset=248 (local.get $row))))

;; ---------------------------------------------------------------------------------------------
;; a pair's line (fit5u.rs, part 8)

;; $uf_own(e, t, v, from, end, wide) -> f64: e and one kind's v C v over its field words (referee `own_field`): the
;; row m's sum over n of C_mn v_n, times v_m, m rising.
;;   t: the kind's square. v: the kind's words. from, end: the field's bytes. wide: the bytes of a row of the square.
(func $uf_own (param $e f64) (param $t i32) (param $v i32) (param $from i32) (param $end i32) (param $wide i32)
  (result f64)
  (local $m i32) (local $n i32) (local $x f64) (local $row i32)
  (local.set $m (local.get $from))
  ;; one pass: row m / 8, and in it column n / 8
  (loop $rows
    (local.set $row (i32.add (local.get $t) (i32.mul (i32.shr_u (local.get $m) (i32.const 3)) (local.get $wide))))
    (local.set $x (f64.const 0.0))
    (local.set $n (local.get $from))
    (loop $columns
      (local.set $x
        (f64.add (local.get $x)
          (f64.mul (f64.load offset=0 (i32.add (local.get $row) (local.get $n)))
            (f64.load offset=0 (i32.add (local.get $v) (local.get $n))))))
      (local.set $n (i32.add (local.get $n) (i32.const 8)))
      (br_if $columns (i32.lt_u (local.get $n) (local.get $end))))
    (local.set $e
      (f64.add (local.get $e) (f64.mul (local.get $x) (f64.load offset=0 (i32.add (local.get $v) (local.get $m))))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $rows (i32.lt_u (local.get $m) (local.get $end))))
  (local.get $e))

;; $uf_own_field(t, v) -> f64: 0.5 f C_ff f of what one water gathers, hartree (referee `own_field`).
;;   t: four squares laid as UTAB5. v: 40 f64. Reads them.
(func $uf_own_field (param $t i32) (param $v i32) (result f64)
  (local $e f64)
  (local.set $e
    (call $uf_own (f64.const 0.0) (local.get $t) (local.get $v) (i32.const 104) (i32.const 128) (i32.const 128)))
  (local.set $e
    (call $uf_own (local.get $e) (i32.add (local.get $t) (i32.const 2048)) (i32.add (local.get $v) (i32.const 128))
      (i32.const 64) (i32.const 88) (i32.const 96)))
  (local.set $e
    (call $uf_own (local.get $e) (i32.add (local.get $t) (i32.const 3104)) (i32.add (local.get $v) (i32.const 224))
      (i32.const 48) (i32.const 64) (i32.const 64)))
  (local.set $e
    (call $uf_own (local.get $e) (i32.add (local.get $t) (i32.const 3616)) (i32.add (local.get $v) (i32.const 288))
      (i32.const 24) (i32.const 32) (i32.const 32)))
  (f64.mul (f64.const 0.5) (local.get $e)))

;; $uf_parts(row, t): THE PARTS OF A PAIR UNDER LAW 6 but for its function, four f64 into PT, hartree (referee
;; `parts`): the charges as small clouds, the walls, C6' ((v v) v) with v one over the square of the oxygens'
;; distance, and the bending with each water's own part of the field.
;;   row: a row of the pairs' map. t: four squares laid as UTAB5. No result. Reads LN, XCON5's walls. Writes BO, ME,
;;   BT, TV, TU.
(func $uf_parts (param $row i32) (param $t i32)
  (local $a i32) (local $b i32) (local $bo i32) (local $d i32) (local $wall i32) (local $u f64) (local $g f64)
  (local $v f64) (local $q i32) (local $to i32)
  (call $uf_meet (local.get $row) (i32.const 2))
  (local.set $bo (i32.add (global.get $UWORK5) (i32.const 0x785300)))  ;; BO
  (local.set $d (i32.add (global.get $UWORK5) (i32.const 0x786200)))  ;; TV
  (local.set $q (i32.add (global.get $UWORK5) (i32.const 0x785248)))  ;; LQ
  ;; one pass: site a / 8 of the first water
  (loop $first
    (local.set $b (i32.const 0))
    ;; one pass: site b / 8 of the second, 216 bytes on, and the wall of the class its count of hydrogens names
    (loop $second
      (call $uf_less (i32.add (i32.add (local.get $bo) (i32.const 72)) (i32.mul (local.get $a) (i32.const 3)))
        (i32.add (i32.add (local.get $bo) (i32.const 288)) (i32.mul (local.get $b) (i32.const 3))) (local.get $d))
      (local.set $u
        (f64.add (local.get $u)
          (f64.mul
            (f64.mul (f64.load offset=0 (i32.add (local.get $q) (local.get $a)))
              (f64.load offset=0 (i32.add (local.get $q) (local.get $b))))
            (call $uf_potential (call $uf_dot (local.get $d) (local.get $d))))))
      (local.set $wall
        (i32.add (global.get $XCON5)
          (i32.shl
            (i32.add (i32.ne (local.get $a) (i32.const 0)) (i32.ne (local.get $b) (i32.const 0)))
            (i32.const 4))))
      (call $uf_less (i32.add (local.get $bo) (i32.mul (local.get $a) (i32.const 3)))
        (i32.add (i32.add (local.get $bo) (i32.const 216)) (i32.mul (local.get $b) (i32.const 3))) (local.get $d))
      (local.set $g
        (f64.add (local.get $g)
          (f64.mul (f64.load offset=0 (local.get $wall))
            (call $l_exp
              (f64.neg
                (f64.mul (f64.load offset=8 (local.get $wall))
                  (f64.sqrt (call $uf_dot (local.get $d) (local.get $d)))))))))
      (local.set $b (i32.add (local.get $b) (i32.const 8)))
      (br_if $second (i32.lt_u (local.get $b) (i32.const 24))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $a) (i32.const 24))))
  (call $uf_less (local.get $bo) (i32.add (local.get $bo) (i32.const 216)) (local.get $d))
  (local.set $v (f64.div (f64.const 1.0) (call $uf_dot (local.get $d) (local.get $d))))
  (local.set $to (i32.add (global.get $UWORK5) (i32.const 0x786280)))  ;; PT
  (f64.store offset=0 (local.get $to) (local.get $u))
  (f64.store offset=8 (local.get $to) (local.get $g))
  (f64.store offset=16 (local.get $to)
    ;; LC
    (f64.mul
      (f64.load offset=0 (i32.add (global.get $UWORK5) (i32.const 0x785288)))
      (f64.mul (f64.mul (local.get $v) (local.get $v)) (local.get $v))))
  (f64.store offset=24 (local.get $to)
    (f64.add
      ;; ME
      (f64.add
        (call $uf_bent (i32.const 2) (i32.const 0) (i32.const 1))
        (call $uf_own_field (local.get $t) (i32.add (global.get $UWORK5) (i32.const 0x785600))))
      ;; ME
      (call $uf_own_field
        (local.get $t) (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.const 320))))))

;; $uf_left(row) -> f64: WHAT LAW 6 LEAVES OF A PAIR FOR ITS FUNCTION, (((E - U) - G) + pull) - own, hartree (referee
;; `pairs`), by the squares of the fit that runs. 9q_fit5y.wat's $yf_pairs calls it.
;;   row: a row of the pairs' map. Reads LN, TN. Writes PT.
(func $uf_left (param $row i32) (result f64)
  (local $p i32)
  (call $uf_parts (local.get $row) (i32.add (global.get $UWORK5) (i32.const 0x781A80)))  ;; TN
  (local.set $p (i32.add (global.get $UWORK5) (i32.const 0x786280)))  ;; PT
  (f64.sub
    (f64.add
      (f64.sub (f64.sub (call $yf_energy (local.get $row)) (f64.load offset=0 (local.get $p)))
        (f64.load offset=8 (local.get $p)))
      (f64.load offset=16 (local.get $p)))
    (f64.load offset=24 (local.get $p))))

;; ---------------------------------------------------------------------------------------------
;; the steps of the near third's fit (fit5u.rs, part 7)

;; $uf_lower(h, p) -> i64: FNV-1a 64 continued from h over the lower half of the square at p by columns: rows j to 244
;; of column j, j ascending (referee `Ridge::lower`). Reads memory only.
(func $uf_lower (param $h i64) (param $p i32) (result i64)
  (local $j i32)
  ;; one pass: column j, whose diagonal is 1,992 bytes past the one before it
  (loop $column
    (local.set $h (call $yf_words (local.get $h) (local.get $p) (i32.sub (i32.const 245) (local.get $j))))
    (local.set $p (i32.add (local.get $p) (i32.const 1992)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 245))))
  (local.get $h))

;; $uf_triples(n, first): THE ROWS OF THE TRIPLES, their 245 columns bare; and where first is 1 what no pass changes:
;; the remainders, the shells, the rows a shell, the two roots of the constants and digest 0 (referee `thirds`).
;;   n: the triples. No result. Reads ZMAP5, LN. Writes ZR; where first is 1 YV, SH and CN's words 48 to 56 and
;;   digest.
(func $uf_triples (param $n i32) (param $first i32)
  (local $row i32) (local $z i32) (local $g i32) (local $e f64) (local $y f64) (local $all f64) (local $lefts f64)
  (local $s i32) (local $of f64)
  (local.set $row (i32.add (global.get $ZMAP5) (i32.const 128)))
  (local.set $z (global.get $UWORK5))  ;; ZR
  ;; one pass: the triple whose word is at g
  (loop $triple
    (call $uf_meet (local.get $row) (i32.const 3))
    (call $uf_columns (local.get $z))
    (if (local.get $first)
      (then
        (local.set $e (call $uf_line (local.get $row)))
        (local.set $y (f64.sub (local.get $e) (call $uf_bent_third)))
        (local.set $s (call $uf_shell (local.get $row)))
        ;; YV
        (f64.store offset=0
          (i32.add (i32.add (global.get $UWORK5) (i32.const 0x73A500)) (local.get $g)) (local.get $y))
        ;; SH
        (f64.store offset=0
          (i32.add (i32.add (global.get $UWORK5) (i32.const 0x746500)) (local.get $g))
          (f64.convert_i32_s (local.get $s)))
        ;; CN48
        (call $uf_join
          (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EC00)) (i32.shl (local.get $s) (i32.const 3)))
          (f64.const 1.0))
        (local.set $all (f64.add (local.get $all) (f64.mul (local.get $e) (local.get $e))))
        (local.set $lefts (f64.add (local.get $lefts) (f64.mul (local.get $y) (local.get $y))))))
    (local.set $row (i32.add (local.get $row) (i32.const 256)))
    (local.set $z (i32.add (local.get $z) (i32.const 1984)))
    (local.set $g (i32.add (local.get $g) (i32.const 8)))
    (br_if $triple (i32.lt_u (local.get $g) (i32.shl (local.get $n) (i32.const 3)))))
  (if (local.get $first)
    (then
      (local.set $of (f64.convert_i32_s (local.get $n)))
      ;; CN55
      (f64.store offset=0
        (i32.add (global.get $UWORK5) (i32.const 0x77EC38)) (f64.sqrt (f64.div (local.get $all) (local.get $of))))
      ;; CN55
      (f64.store offset=8
        (i32.add (global.get $UWORK5) (i32.const 0x77EC38)) (f64.sqrt (f64.div (local.get $lefts) (local.get $of))))
      (i64.store offset=0 (i32.add (global.get $UWORK5) (i32.const 0x77EE80))  ;; DG0
        ;; YV, SH
        (call $yf_words
          (call $m_fnv (i32.add (global.get $UWORK5) (i32.const 0x73A500)) (i32.shl (local.get $n) (i32.const 3)))
          (i32.add (global.get $UWORK5) (i32.const 0x746500)) (local.get $n))))))

;; $uf_sizes(n, e, to): THE SHELLS' SIZES (referee `thirds`, `sizes`): the root of the mean square of the errors at e
;; a shell; a shell without a row takes the one before it, and one before the first filled shell that shell's; a size
;; of 0.0 is 1.0.
;;   n: the triples. e: n f64. to: where the seven go. No result. Reads SH and CN's rows a shell.
(func $uf_sizes (param $n i32) (param $e i32) (param $to i32)
  (local $i i32) (local $s i32) (local $x f64) (local $last f64)
  (call $m_zero (local.get $to) (i32.const 56))
  ;; one pass: the triple at i
  (loop $triple
    (local.set $x (f64.load offset=0 (i32.add (local.get $e) (local.get $i))))
    (call $uf_join
      (i32.add (local.get $to)
        ;; SH
        (i32.shl
          (i32.trunc_f64_s
            (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x746500)) (local.get $i))))
          (i32.const 3)))
      (f64.mul (local.get $x) (local.get $x)))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $triple (i32.lt_u (local.get $i) (i32.shl (local.get $n) (i32.const 3)))))
  ;; one pass: shell s / 8
  (loop $shell
    ;; CN48
    (local.set $x (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EC00)) (local.get $s))))
    (if (f64.ne (local.get $x) (f64.const 0.0))
      (then
        (local.set $last
          (f64.sqrt (f64.div (f64.load offset=0 (i32.add (local.get $to) (local.get $s))) (local.get $x))))
        (if (f64.eq (local.get $last) (f64.const 0.0)) (then (local.set $last (f64.const 1.0))))))
    (f64.store offset=0 (i32.add (local.get $to) (local.get $s)) (local.get $last))
    (local.set $s (i32.add (local.get $s) (i32.const 8)))
    (br_if $shell (i32.lt_u (local.get $s) (i32.const 56))))
  ;; one pass: shell s / 8 from the last down
  (loop $down
    (local.set $s (i32.sub (local.get $s) (i32.const 8)))
    (local.set $x (f64.load offset=0 (i32.add (local.get $to) (local.get $s))))
    (if (f64.eq (local.get $x) (f64.const 0.0))
      (then (f64.store offset=0 (i32.add (local.get $to) (local.get $s)) (local.get $last))))
    (local.set $last (f64.load offset=0 (i32.add (local.get $to) (local.get $s))))
    (br_if $down (local.get $s))))

;; $uf_weighed(n, w): the rows and the remainders over their shells' weights (referee `thirds`).
;;   n: the triples. w: seven f64. No result. Reads YV, SH. Writes YS and ZR in place, two columns a vector.
(func $uf_weighed (param $n i32) (param $w i32)
  (local $i i32) (local $z i32) (local $end i32) (local $g f64)
  (local.set $z (global.get $UWORK5))  ;; ZR
  ;; one pass: the triple at i
  (loop $triple
    (local.set $g
      (f64.load offset=0
        (i32.add (local.get $w)
          ;; SH
          (i32.shl
            (i32.trunc_f64_s
              (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x746500)) (local.get $i))))
            (i32.const 3)))))
    (f64.store offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x740500)) (local.get $i))  ;; YS
      ;; YV
      (f64.div
        (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x73A500)) (local.get $i)))
        (local.get $g)))
    (local.set $end (i32.add (local.get $z) (i32.const 1984)))
    ;; one pass: two columns
    (loop $two
      (v128.store offset=0
        (local.get $z) (f64x2.div (v128.load offset=0 (local.get $z)) (f64x2.splat (local.get $g))))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $z) (local.get $end))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $triple (i32.lt_u (local.get $i) (i32.shl (local.get $n) (i32.const 3))))))

;; $uf_scales(n): s_j = 1 / sqrt((sum over the triples of v_ij v_ij) / n), 1.0 where the sum is 0; then z = v s in
;; place (referee `Ridge::scales`). No result. Reads and writes ZR, writes S.
;; Must not break: the sums run over the triples in the map's order, two columns a vector.
(func $uf_scales (param $n i32)
  (local $s i32) (local $end i32) (local $z i32) (local $last i32) (local $x f64)
  (local.set $s (i32.add (global.get $UWORK5) (i32.const 0x738DC0)))  ;; S
  (local.set $end (i32.add (local.get $s) (i32.const 1984)))
  (call $m_zero (local.get $s) (i32.const 1984))
  (local.set $z (global.get $UWORK5))  ;; ZR
  (local.set $last (i32.add (local.get $z) (i32.mul (local.get $n) (i32.const 1984))))
  ;; one pass: a triple's row, and in it two columns
  (loop $triple
    (loop $two
      (v128.store offset=0 (local.get $s)
        (f64x2.add (v128.load offset=0 (local.get $s))
          (f64x2.mul (v128.load offset=0 (local.get $z)) (v128.load offset=0 (local.get $z)))))
      (local.set $s (i32.add (local.get $s) (i32.const 16)))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $s) (local.get $end))))
    (local.set $s (i32.sub (local.get $s) (i32.const 1984)))
    (br_if $triple (i32.lt_u (local.get $z) (local.get $last))))
  ;; one pass: a column's scale
  (loop $scale
    (local.set $x (f64.load offset=0 (local.get $s)))
    (f64.store offset=0 (local.get $s)
      (select (f64.const 1.0)
        (f64.div (f64.const 1.0) (f64.sqrt (f64.div (local.get $x) (f64.convert_i32_s (local.get $n)))))
        (f64.eq (local.get $x) (f64.const 0.0))))
    (local.set $s (i32.add (local.get $s) (i32.const 8)))
    (br_if $scale (i32.lt_u (local.get $s) (local.get $end))))
  (local.set $s (i32.sub (local.get $s) (i32.const 1984)))
  (local.set $z (global.get $UWORK5))  ;; ZR
  ;; one pass: a triple's row, and in it two columns
  (loop $scaled
    (loop $two
      (v128.store offset=0 (local.get $z)
        (f64x2.mul (v128.load offset=0 (local.get $z)) (v128.load offset=0 (local.get $s))))
      (local.set $s (i32.add (local.get $s) (i32.const 16)))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $s) (local.get $end))))
    (local.set $s (i32.sub (local.get $s) (i32.const 1984)))
    (br_if $scaled (i32.lt_u (local.get $z) (local.get $last)))))

;; $uf_normal(n): the lower half of Z'Z and the right side Z'y, four triples at a time and what is left one at a time,
;; each entry taking its products in the map's order (referee `Ridge::normal`).
;;   No result. Reads ZR, YS. Writes NM, GV.
;; Must not break: the four products join an entry one after the other. A word above the diagonal is written too where
;; j is odd, and nothing reads it.
(func $uf_normal (param $n i32)
  (local $gv i32) (local $g i32) (local $z i32) (local $j i32) (local $k i32) (local $to i32) (local $y i32)
  (local $step i32) (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $t f64)
  (local.set $gv (i32.add (global.get $UWORK5) (i32.const 0x738600)))  ;; GV
  (call $m_zero (i32.add (global.get $UWORK5) (i32.const 0x5D0000)) (i32.const 492032))  ;; NM
  (call $m_zero (local.get $gv) (i32.const 1984))
  (local.set $z (global.get $UWORK5))  ;; ZR
  (block $all
    ;; one pass: the triples from g on, step of them
    (loop $triples
      (br_if $all (i32.ge_u (local.get $g) (local.get $n)))
      (local.set $step
        (select (i32.const 4) (i32.const 1) (i32.le_u (i32.add (local.get $g) (i32.const 4)) (local.get $n))))
      ;; YS
      (local.set $y
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x740500)) (i32.shl (local.get $g) (i32.const 3))))
      (local.set $j (i32.const 0))
      ;; one pass: column j / 8, j bytes along a row
      (loop $column
        (local.set $to (i32.add (local.get $z) (local.get $j)))
        (local.set $a (v128.load64_splat offset=0 (local.get $to)))
        (local.set $t
          (f64.add (f64.load offset=0 (i32.add (local.get $gv) (local.get $j)))
            (f64.mul (f64x2.extract_lane 0 (local.get $a)) (f64.load offset=0 (local.get $y)))))
        (local.set $k (i32.and (local.get $j) (i32.const -16)))
        (if (i32.eq (local.get $step) (i32.const 4))
          (then
            (local.set $b (v128.load64_splat offset=1984 (local.get $to)))
            (local.set $c (v128.load64_splat offset=3968 (local.get $to)))
            (local.set $d (v128.load64_splat offset=5952 (local.get $to)))
            (local.set $t
              (f64.add
                (f64.add
                  (f64.add (local.get $t)
                    (f64.mul (f64x2.extract_lane 0 (local.get $b)) (f64.load offset=8 (local.get $y))))
                  (f64.mul (f64x2.extract_lane 0 (local.get $c)) (f64.load offset=16 (local.get $y))))
                (f64.mul (f64x2.extract_lane 0 (local.get $d)) (f64.load offset=24 (local.get $y)))))
            ;; NM
            (local.set $to
              (i32.add (i32.add (global.get $UWORK5) (i32.const 0x5D0000)) (i32.mul (local.get $j) (i32.const 248))))
            ;; one pass: rows k / 8 and the next
            (loop $rows
              (v128.store offset=0 (i32.add (local.get $to) (local.get $k))
                (f64x2.add
                  (f64x2.add
                    (f64x2.add
                      (f64x2.add (v128.load offset=0 (i32.add (local.get $to) (local.get $k)))
                        (f64x2.mul (local.get $a) (v128.load offset=0 (i32.add (local.get $z) (local.get $k)))))
                      (f64x2.mul (local.get $b) (v128.load offset=1984 (i32.add (local.get $z) (local.get $k)))))
                    (f64x2.mul (local.get $c) (v128.load offset=3968 (i32.add (local.get $z) (local.get $k)))))
                  (f64x2.mul (local.get $d) (v128.load offset=5952 (i32.add (local.get $z) (local.get $k))))))
              (local.set $k (i32.add (local.get $k) (i32.const 16)))
              (br_if $rows (i32.lt_u (local.get $k) (i32.const 1984)))))
          (else
            ;; NM
            (local.set $to
              (i32.add (i32.add (global.get $UWORK5) (i32.const 0x5D0000)) (i32.mul (local.get $j) (i32.const 248))))
            ;; one pass: rows k / 8 and the next
            (loop $rows
              (v128.store offset=0 (i32.add (local.get $to) (local.get $k))
                (f64x2.add (v128.load offset=0 (i32.add (local.get $to) (local.get $k)))
                  (f64x2.mul (local.get $a) (v128.load offset=0 (i32.add (local.get $z) (local.get $k))))))
              (local.set $k (i32.add (local.get $k) (i32.const 16)))
              (br_if $rows (i32.lt_u (local.get $k) (i32.const 1984))))))
        (f64.store offset=0 (i32.add (local.get $gv) (local.get $j)) (local.get $t))
        (local.set $j (i32.add (local.get $j) (i32.const 8)))
        (br_if $column (i32.lt_u (local.get $j) (i32.const 1960))))
      (local.set $z (i32.add (local.get $z) (i32.mul (local.get $step) (i32.const 1984))))
      (local.set $g (i32.add (local.get $g) (local.get $step)))
      (br $triples))))

;; $uf_factor(add) -> i32: CHOLESKY'S FACTOR of the normal matrix with add on its diagonal, column by column (referee
;; `Ridge::factor`), and then its upper half: the entries of row j before the diagonal, side by side from 248 j on.
;; Result: 1; 0 where a pivot is not over 0, and a NaN is not. Reads NM. Writes LF.
;; Must not break: a column takes the columns before it in rising order. The upper half is laid when every column
;; stands, for a word above the diagonal is written on the way where j is odd.
(func $uf_factor (param $add f64) (result i32)
  (local $lf i32) (local $col i32) (local $from i32) (local $j i32) (local $i i32) (local $top i32)
  (local $l v128) (local $p f64)
  (local.set $lf (i32.add (global.get $UWORK5) (i32.const 0x648200)))  ;; LF
  (local.set $col (local.get $lf))
  (call $m_copy (local.get $lf) (i32.add (global.get $UWORK5) (i32.const 0x5D0000)) (i32.const 492032))  ;; NM
  ;; one pass: column j / 8, j bytes along it its diagonal
  (loop $column
    (local.set $top (i32.and (local.get $j) (i32.const -16)))
    (f64.store offset=0 (i32.add (local.get $col) (local.get $j))
      (f64.add (f64.load offset=0 (i32.add (local.get $col) (local.get $j))) (local.get $add)))
    (local.set $from (local.get $lf))
    (block $ready
      ;; one pass: the column at from, before this one
      (loop $before
        (br_if $ready (i32.ge_u (local.get $from) (local.get $col)))
        (local.set $l (v128.load64_splat offset=0 (i32.add (local.get $from) (local.get $j))))
        (local.set $i (local.get $top))
        ;; one pass: rows i / 8 and the next
        (loop $rows
          (v128.store offset=0 (i32.add (local.get $col) (local.get $i))
            (f64x2.sub (v128.load offset=0 (i32.add (local.get $col) (local.get $i)))
              (f64x2.mul (v128.load offset=0 (i32.add (local.get $from) (local.get $i))) (local.get $l))))
          (local.set $i (i32.add (local.get $i) (i32.const 16)))
          (br_if $rows (i32.lt_u (local.get $i) (i32.const 1984))))
        (local.set $from (i32.add (local.get $from) (i32.const 1984)))
        (br $before)))
    (local.set $p (f64.load offset=0 (i32.add (local.get $col) (local.get $j))))
    (if (i32.eqz (f64.gt (local.get $p) (f64.const 0.0))) (then (return (i32.const 0))))
    (local.set $p (f64.sqrt (local.get $p)))
    (f64.store offset=0 (i32.add (local.get $col) (local.get $j)) (local.get $p))
    ;; one pass: row i / 8 under the diagonal; the last three are no number's
    (local.set $i (i32.add (local.get $j) (i32.const 8)))
    (loop $rest
      (f64.store offset=0 (i32.add (local.get $col) (local.get $i))
        (f64.div (f64.load offset=0 (i32.add (local.get $col) (local.get $i))) (local.get $p)))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br_if $rest (i32.lt_u (local.get $i) (i32.const 1984))))
    (local.set $col (i32.add (local.get $col) (i32.const 1984)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 1960))))
  ;; one pass: row j / 8 of the upper half, from the second on, and in it the entry of column i / 8
  (local.set $j (i32.const 8))
  (loop $row
    (local.set $col (i32.add (local.get $lf) (i32.mul (local.get $j) (i32.const 248))))
    (local.set $from (i32.add (local.get $lf) (local.get $j)))
    (local.set $i (i32.const 0))
    (loop $entry
      (f64.store offset=0 (i32.add (local.get $col) (local.get $i)) (f64.load offset=0 (local.get $from)))
      (local.set $from (i32.add (local.get $from) (i32.const 1984)))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br_if $entry (i32.lt_u (local.get $i) (local.get $j))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $j) (i32.const 1960))))
  (i32.const 1))

;; $uf_triangles(l, x): the two triangles of the factor l on the 245 at x, in place, the forward one column by column,
;; the back one row by row (referee `Ridge::triangles`). No result. Reads l.
(func $uf_triangles (param $l i32) (param $x i32)
  (local $k i32) (local $i i32) (local $t f64)
  ;; one pass: column k / 8 leaves the rows past it
  (loop $forward
    (local.set $t
      (f64.div (f64.load offset=0 (i32.add (local.get $x) (local.get $k)))
        (f64.load offset=0 (i32.add (local.get $l) (local.get $k)))))
    (f64.store offset=0 (i32.add (local.get $x) (local.get $k)) (local.get $t))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (local.set $i (local.get $k))
    (block $past
      (loop $row
        (br_if $past (i32.ge_u (local.get $i) (i32.const 1960)))
        (f64.store offset=0 (i32.add (local.get $x) (local.get $i))
          (f64.sub (f64.load offset=0 (i32.add (local.get $x) (local.get $i)))
            (f64.mul (f64.load offset=0 (i32.add (local.get $l) (local.get $i))) (local.get $t))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $row)))
    (local.set $l (i32.add (local.get $l) (i32.const 1984)))
    (br_if $forward (i32.lt_u (local.get $k) (i32.const 1960))))
  ;; one pass: row k / 8 from the last up, the rows past it known
  (loop $back
    (local.set $k (i32.sub (local.get $k) (i32.const 8)))
    (local.set $l (i32.sub (local.get $l) (i32.const 1984)))
    (local.set $t (f64.load offset=0 (i32.add (local.get $x) (local.get $k))))
    (local.set $i (i32.add (local.get $k) (i32.const 8)))
    (block $past
      (loop $row
        (br_if $past (i32.ge_u (local.get $i) (i32.const 1960)))
        (local.set $t
          (f64.sub (local.get $t)
            (f64.mul (f64.load offset=0 (i32.add (local.get $l) (local.get $i)))
              (f64.load offset=0 (i32.add (local.get $x) (local.get $i))))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $row)))
    (f64.store offset=0 (i32.add (local.get $x) (local.get $k))
      (f64.div (local.get $t) (f64.load offset=0 (i32.add (local.get $l) (local.get $k)))))
    (br_if $back (local.get $k))))

;; $uf_down(l): TWELVE ROWS DOWN A FACTOR, side by side in PG, in place: u_j less L_jk u_k for each k before j,
;; ascending, then over L_jj; and the sum of the squares of each, from +0.0, j ascending (referee `Ridge::errors`). It
;; is where a fit's time goes: twelve places of the grid take every triple down.
;;   l: the factor, with its upper half laid ($uf_factor). No result. Reads l. Writes PG and HS.
;; Must not break: the six vectors hold twelve rows that share no number.
(func $uf_down (param $l i32)
  (local $pg i32) (local $at i32) (local $end i32) (local $diag i32) (local $p i32) (local $q i32) (local $x v128)
  (local $a0 v128) (local $a1 v128) (local $a2 v128) (local $a3 v128) (local $a4 v128) (local $a5 v128)
  (local $h0 v128) (local $h1 v128) (local $h2 v128) (local $h3 v128) (local $h4 v128) (local $h5 v128)
  (local.set $pg (i32.add (global.get $UWORK5) (i32.const 0x778CC0)))  ;; PG
  (local.set $at (local.get $pg))
  (local.set $end (i32.add (local.get $pg) (i32.const 23520)))
  (local.set $diag (local.get $l))
  ;; one pass: line j of PG, at at; l is row j of the factor and diag its diagonal
  (loop $line
    (local.set $a0 (v128.load offset=0 (local.get $at)))
    (local.set $a1 (v128.load offset=16 (local.get $at)))
    (local.set $a2 (v128.load offset=32 (local.get $at)))
    (local.set $a3 (v128.load offset=48 (local.get $at)))
    (local.set $a4 (v128.load offset=64 (local.get $at)))
    (local.set $a5 (v128.load offset=80 (local.get $at)))
    (local.set $p (local.get $l))
    (local.set $q (local.get $pg))
    ;; one pass: line k before it. Line 0 has none
    (block $none
      (br_if $none (i32.ge_u (local.get $p) (local.get $diag)))
      (loop $before
        (local.set $x (v128.load64_splat offset=0 (local.get $p)))
        (local.set $a0 (f64x2.sub (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $q)))))
        (local.set $a1 (f64x2.sub (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $q)))))
        (local.set $a2 (f64x2.sub (local.get $a2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $q)))))
        (local.set $a3 (f64x2.sub (local.get $a3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $q)))))
        (local.set $a4 (f64x2.sub (local.get $a4) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $q)))))
        (local.set $a5 (f64x2.sub (local.get $a5) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $q)))))
        (local.set $q (i32.add (local.get $q) (i32.const 96)))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (br_if $before (i32.lt_u (local.get $p) (local.get $diag)))))
    (local.set $x (v128.load64_splat offset=0 (local.get $diag)))
    (local.set $a0 (f64x2.div (local.get $a0) (local.get $x)))
    (local.set $a1 (f64x2.div (local.get $a1) (local.get $x)))
    (local.set $a2 (f64x2.div (local.get $a2) (local.get $x)))
    (local.set $a3 (f64x2.div (local.get $a3) (local.get $x)))
    (local.set $a4 (f64x2.div (local.get $a4) (local.get $x)))
    (local.set $a5 (f64x2.div (local.get $a5) (local.get $x)))
    (v128.store offset=0 (local.get $at) (local.get $a0))
    (v128.store offset=16 (local.get $at) (local.get $a1))
    (v128.store offset=32 (local.get $at) (local.get $a2))
    (v128.store offset=48 (local.get $at) (local.get $a3))
    (v128.store offset=64 (local.get $at) (local.get $a4))
    (v128.store offset=80 (local.get $at) (local.get $a5))
    (local.set $h0 (f64x2.add (local.get $h0) (f64x2.mul (local.get $a0) (local.get $a0))))
    (local.set $h1 (f64x2.add (local.get $h1) (f64x2.mul (local.get $a1) (local.get $a1))))
    (local.set $h2 (f64x2.add (local.get $h2) (f64x2.mul (local.get $a2) (local.get $a2))))
    (local.set $h3 (f64x2.add (local.get $h3) (f64x2.mul (local.get $a3) (local.get $a3))))
    (local.set $h4 (f64x2.add (local.get $h4) (f64x2.mul (local.get $a4) (local.get $a4))))
    (local.set $h5 (f64x2.add (local.get $h5) (f64x2.mul (local.get $a5) (local.get $a5))))
    (local.set $l (i32.add (local.get $l) (i32.const 1984)))
    (local.set $diag (i32.add (local.get $diag) (i32.const 1992)))
    (local.set $at (i32.add (local.get $at) (i32.const 96)))
    (br_if $line (i32.lt_u (local.get $at) (local.get $end))))
  ;; HS, 96 bytes past PG's end
  (v128.store offset=96 (local.get $end) (local.get $h0))
  (v128.store offset=112 (local.get $end) (local.get $h1))
  (v128.store offset=128 (local.get $end) (local.get $h2))
  (v128.store offset=144 (local.get $end) (local.get $h3))
  (v128.store offset=160 (local.get $end) (local.get $h4))
  (v128.store offset=176 (local.get $end) (local.get $h5)))

;; $uf_errors(n): each triple's error, e = z x - y, and its error left out of the fit, e / (1 - |inverse of L times
;; z|^2), twelve triples at a time (referee `Ridge::errors`). Past an n that is no multiple of twelve the last triple
;; stands again in the lanes that are left, and nothing is written for them.
;;   n: the triples. No result. Reads ZR, XV, LF, YS. Writes EV, FV, and PG, AT and HS.
;; Must not break: z x is summed from +0.0 over the 245, ascending, before the rows go down the factor.
(func $uf_errors (param $n i32)
  (local $i i32) (local $l i32) (local $g i32) (local $at i32) (local $x i32) (local $stop i32) (local $z0 i32)
  (local $z1 i32) (local $s0 v128) (local $e f64) (local $v v128)
  (local.set $stop (i32.add (i32.add (global.get $UWORK5) (i32.const 0x739580)) (i32.const 1960)))  ;; XV
  ;; one pass: twelve triples from i on
  (loop $twelve
    ;; one pass: triples i + l and i + l + 1 into two lanes of PG's lines, with their sums of z x
    (local.set $l (i32.const 0))
    (loop $two
      (local.set $g (i32.add (local.get $i) (local.get $l)))
      (local.set $z0
        (i32.add (global.get $UWORK5)  ;; ZR
          (i32.mul (i32.const 1984)
            (select (local.get $g) (i32.sub (local.get $n) (i32.const 1)) (i32.lt_u (local.get $g) (local.get $n))))))
      (local.set $g (i32.add (local.get $g) (i32.const 1)))
      (local.set $z1
        (i32.add (global.get $UWORK5)  ;; ZR
          (i32.mul (i32.const 1984)
            (select (local.get $g) (i32.sub (local.get $n) (i32.const 1)) (i32.lt_u (local.get $g) (local.get $n))))))
      (local.set $s0 (v128.const f64x2 0.0 0.0))
      (local.set $x (i32.add (global.get $UWORK5) (i32.const 0x739580)))  ;; XV
      ;; PG
      (local.set $at
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x778CC0)) (i32.shl (local.get $l) (i32.const 3))))
      ;; one pass: number j
      (loop $number
        (local.set $v
          (v128.load64_lane offset=0 1 (local.get $z1) (v128.load64_zero offset=0 (local.get $z0))))
        (v128.store offset=0 (local.get $at) (local.get $v))
        (local.set $s0
          (f64x2.add (local.get $s0) (f64x2.mul (local.get $v) (v128.load64_splat offset=0 (local.get $x)))))
        (local.set $z0 (i32.add (local.get $z0) (i32.const 8)))
        (local.set $z1 (i32.add (local.get $z1) (i32.const 8)))
        (local.set $at (i32.add (local.get $at) (i32.const 96)))
        (local.set $x (i32.add (local.get $x) (i32.const 8)))
        (br_if $number (i32.lt_u (local.get $x) (local.get $stop))))
      (v128.store offset=0 (local.get $at) (local.get $s0))  ;; AT, the line past PG's last
      (local.set $l (i32.add (local.get $l) (i32.const 2)))
      (br_if $two (i32.lt_u (local.get $l) (i32.const 12))))
    (call $uf_down (i32.add (global.get $UWORK5) (i32.const 0x648200)))  ;; LF
    ;; one pass: triple i, its error and its error left out
    ;; PG: AT, and HS 96 bytes past it
    (local.set $at (i32.add (i32.add (global.get $UWORK5) (i32.const 0x778CC0)) (i32.const 23520)))
    (local.set $l (i32.const 0))
    (loop $one
      (local.set $g (i32.shl (local.get $i) (i32.const 3)))
      ;; YS
      (local.set $e
        (f64.sub
          (f64.load offset=0 (local.get $at))
          (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x740500)) (local.get $g)))))
      ;; EV
      (f64.store offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x74C500)) (local.get $g)) (local.get $e))
      (f64.store offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x752500)) (local.get $g))  ;; FV
        (f64.div (local.get $e) (f64.sub (f64.const 1.0) (f64.load offset=96 (local.get $at)))))
      (local.set $at (i32.add (local.get $at) (i32.const 8)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $one
        (i32.and (i32.lt_u (local.get $l) (i32.const 12)) (i32.lt_u (local.get $i) (local.get $n)))))
    (br_if $twelve (i32.lt_u (local.get $i) (local.get $n)))))

;; $uf_pass(n, p) -> i32: ONE PASS OF THE WEIGHTS (referee `thirds`): the rows over the weights in CN's words 20 + 7 p
;; on, the scales, the normal matrix and digest 1 + p, then the four ridges, 1e-5 up by tens. The first least mean
;; square on the triples left out wins, and its factor, answer and errors are kept.
;;   n: the triples. p: 0 to 2. Result: 1; 0 where a pivot is not over 0, or no ridge has a mean square that is a
;;   number. Reads ZR, bare. Writes YS to FB and CN's words 2 to 5 and 8 + 4 p on.
(func $uf_pass (param $n i32) (param $p i32) (result i32)
  (local $of f64) (local $l i32) (local $tens f64) (local $ridge f64) (local $left f64) (local $best f64)
  (local.set $of (f64.convert_i32_s (local.get $n)))
  (local.set $best (f64.const inf))
  ;; CN20
  (call $uf_weighed
    (local.get $n)
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EB20)) (i32.mul (local.get $p) (i32.const 56))))
  (call $uf_scales (local.get $n))
  (call $uf_normal (local.get $n))
  ;; DG0: digest 1 + p
  (i64.store offset=8
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EE80)) (i32.shl (local.get $p) (i32.const 3)))
    ;; S, NM, GV
    (call $yf_words
      (call $uf_lower
        (call $m_fnv (i32.add (global.get $UWORK5) (i32.const 0x738DC0)) (i32.const 1960))
        (i32.add (global.get $UWORK5) (i32.const 0x5D0000)))
      (i32.add (global.get $UWORK5) (i32.const 0x738600)) (i32.const 245)))
  (local.set $tens (f64.const 1.0e5))
  ;; one pass: ridge l
  (loop $ridges
    (local.set $ridge (f64.div (f64.const 1.0) (local.get $tens)))
    (if (i32.eqz (call $uf_factor (f64.mul (local.get $ridge) (local.get $of)))) (then (return (i32.const 0))))
    ;; XV, GV
    (call $m_copy
      (i32.add (global.get $UWORK5) (i32.const 0x739580)) (i32.add (global.get $UWORK5) (i32.const 0x738600))
      (i32.const 1984))
    ;; LF, XV
    (call $uf_triangles
      (i32.add (global.get $UWORK5) (i32.const 0x648200)) (i32.add (global.get $UWORK5) (i32.const 0x739580)))
    (call $uf_errors (local.get $n))
    (local.set $left (call $yf_mean (i32.add (global.get $UWORK5) (i32.const 0x752500)) (local.get $n)))  ;; FV
    (f64.store offset=64  ;; CN 8 + 4 p + l
      ;; CN
      (i32.add
        (i32.add (global.get $UWORK5) (i32.const 0x77EA80))
        (i32.shl (i32.add (i32.shl (local.get $p) (i32.const 2)) (local.get $l)) (i32.const 3)))
      (local.get $left))
    (if (f64.lt (local.get $left) (local.get $best))
      (then
        (local.set $best (local.get $left))
        ;; LB, LF
        (call $m_copy
          (i32.add (global.get $UWORK5) (i32.const 0x6C0400)) (i32.add (global.get $UWORK5) (i32.const 0x648200))
          (i32.const 492032))
        ;; XB, XV
        (call $m_copy
          (i32.add (global.get $UWORK5) (i32.const 0x739D40)) (i32.add (global.get $UWORK5) (i32.const 0x739580))
          (i32.const 1984))
        ;; EB, EV
        (call $m_copy
          (i32.add (global.get $UWORK5) (i32.const 0x758500)) (i32.add (global.get $UWORK5) (i32.const 0x74C500))
          (i32.shl (local.get $n) (i32.const 3)))
        ;; FB, FV
        (call $m_copy
          (i32.add (global.get $UWORK5) (i32.const 0x75E500)) (i32.add (global.get $UWORK5) (i32.const 0x752500))
          (i32.shl (local.get $n) (i32.const 3)))
        (f64.store offset=16 (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (local.get $ridge))  ;; CN: 2
        ;; CN: 3
        (f64.store offset=24 (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (f64.convert_i32_s (local.get $l)))
        ;; CN: 4
        (f64.store offset=32 (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (f64.sqrt (local.get $left)))
        ;; CN, EV: 5
        (f64.store offset=40
          (i32.add (global.get $UWORK5) (i32.const 0x77EA80))
          (f64.sqrt (call $yf_mean (i32.add (global.get $UWORK5) (i32.const 0x74C500)) (local.get $n))))))
    (local.set $tens (f64.div (local.get $tens) (f64.const 10.0)))
    (local.set $l (i32.add (local.get $l) (i32.const 1)))
    (br_if $ridges (i32.lt_u (local.get $l) (i32.const 4))))
  (f64.lt (local.get $best) (f64.const inf)))

;; $uf_thirds(n) -> i32: THE NEAR THIRD'S FIT, three passes (WHOLE.md B9; referee `thirds`): the first weighs a shell
;; by the size of its remainders, the next two by its own error left out.
;;   n: the triples. Result: 1; 0 where a pass has none. Reads ZMAP5, LN. Writes the fit's regions, LT the errors left
;;   out of the third pass in hartree, CN but for its word 1 and the pairs', digests 0 to 5.
(func $uf_thirds (param $n i32) (result i32)
  (local $p i32) (local $i i32) (local $g f64)
  ;; CN: 0
  (f64.store offset=0 (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (f64.convert_i32_s (local.get $n)))
  ;; CN: 6, source
  (f64.store offset=48
    (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (f64.convert_i32_s (i32.load offset=4 (global.get $ZMAP5))))
  ;; CN: 7, q
  (f64.store offset=56 (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (f64.load offset=8 (global.get $ZMAP5)))
  ;; CN55, LM: 57 to 60: the bending, the dipole, C6' and C9
  (call $m_copy
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EC38)) (i32.const 16))
    (i32.add (global.get $UWORK5) (i32.const 0x785278)) (i32.const 32))
  ;; CN55, LA: 61 to 63: the bending along x, y and z
  (call $m_copy
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EC38)) (i32.const 48))
    (i32.add (global.get $UWORK5) (i32.const 0x785260)) (i32.const 24))
  (call $uf_triples (local.get $n) (i32.const 1))
  ;; YV, CN20
  (call $uf_sizes
    (local.get $n) (i32.add (global.get $UWORK5) (i32.const 0x73A500))
    (i32.add (global.get $UWORK5) (i32.const 0x77EB20)))
  ;; one pass: pass p of the weights
  (loop $passes
    (if (local.get $p) (then (call $uf_triples (local.get $n) (i32.const 0))))
    (if (i32.eqz (call $uf_pass (local.get $n) (local.get $p))) (then (return (i32.const 0))))
    (local.set $i (i32.const 0))
    ;; one pass: the triple at i, its error left out in hartree
    (loop $triple
      (local.set $g
        (f64.load offset=0
          ;; CN20
          (i32.add
            (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EB20)) (i32.mul (local.get $p) (i32.const 56)))
            ;; SH
            (i32.shl
              (i32.trunc_f64_s
                (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x746500)) (local.get $i))))
              (i32.const 3)))))
      (f64.store offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x772CC0)) (local.get $i))  ;; LT
        ;; FB
        (f64.mul
          (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x75E500)) (local.get $i)))
          (local.get $g)))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br_if $triple (i32.lt_u (local.get $i) (i32.shl (local.get $n) (i32.const 3)))))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    ;; LT, CN20
    (call $uf_sizes
      (local.get $n) (i32.add (global.get $UWORK5) (i32.const 0x772CC0))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EB20)) (i32.mul (local.get $p) (i32.const 56))))
    (br_if $passes (i32.lt_u (local.get $p) (i32.const 3))))
  ;; DG0, LB: digest 4
  (i64.store offset=32
    (i32.add (global.get $UWORK5) (i32.const 0x77EE80))
    (call $uf_lower
      (call $m_fnv (i32.add (global.get $UWORK5) (i32.const 0x6C0400)) (i32.const 0))
      (i32.add (global.get $UWORK5) (i32.const 0x6C0400))))
  (i64.store offset=40 (i32.add (global.get $UWORK5) (i32.const 0x77EE80))  ;; DG0: digest 5
    ;; XB, EB, FB
    (call $yf_words
      (call $yf_words
        (call $m_fnv (i32.add (global.get $UWORK5) (i32.const 0x739D40)) (i32.const 1960))
        (i32.add (global.get $UWORK5) (i32.const 0x758500)) (local.get $n))
      (i32.add (global.get $UWORK5) (i32.const 0x75E500)) (local.get $n)))
  (i32.const 1))

;; $uf_table(): THE FOUR SQUARES into TN, laid as UTAB5: number j, the answer times its scale, at its two places
;; (referee `u_fit`). The three corners stay 0.0. No result. Reads XB, S. Writes TN.
(func $uf_table
  (local $q i32) (local $k i32) (local $len i32) (local $corner i32) (local $m i32) (local $n i32) (local $wide i32)
  (local $j i32) (local $t i32) (local $x f64)
  (call $m_zero (i32.add (global.get $UWORK5) (i32.const 0x781A80)) (i32.const 4096))  ;; TN
  (local.set $t (i32.add (global.get $UWORK5) (i32.const 0x781A80)))  ;; TN
  ;; one pass: kind q, whose rows are its length made even
  (loop $kinds
    (local.set $k (call $uf_kind (local.get $q)))
    (local.set $len (i32.and (local.get $k) (i32.const 255)))
    (local.set $wide (i32.and (i32.add (local.get $len) (i32.const 8)) (i32.const -16)))
    (local.set $corner
      (select (i32.const -1) (i32.and (i32.shr_u (local.get $k) (i32.const 8)) (i32.const 255))
        (i32.eq (local.get $q) (i32.const 3))))
    (local.set $m (i32.const 0))
    ;; one pass: row m / 8, and in it column n / 8 from m up
    (loop $row
      (local.set $n (local.get $m))
      (loop $column
        (if (i32.eqz (i32.and (i32.eq (local.get $m) (local.get $corner)) (i32.eq (local.get $n) (local.get $m))))
          (then
            (local.set $x
              ;; XB, S
              (f64.mul
                (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x739D40)) (local.get $j)))
                (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x738DC0)) (local.get $j)))))
            (local.set $j (i32.add (local.get $j) (i32.const 8)))
            (f64.store offset=0
              (i32.add (i32.add (local.get $t) (local.get $n))
                (i32.mul (i32.shr_u (local.get $m) (i32.const 3)) (local.get $wide)))
              (local.get $x))
            (f64.store offset=0
              (i32.add (i32.add (local.get $t) (local.get $m))
                (i32.mul (i32.shr_u (local.get $n) (i32.const 3)) (local.get $wide)))
              (local.get $x))))
        (local.set $n (i32.add (local.get $n) (i32.const 8)))
        (br_if $column (i32.lt_u (local.get $n) (local.get $len))))
      (local.set $m (i32.add (local.get $m) (i32.const 8)))
      (br_if $row (i32.lt_u (local.get $m) (local.get $len))))
    (local.set $t (i32.add (local.get $t) (i32.mul (i32.shr_u (local.get $len) (i32.const 3)) (local.get $wide))))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br_if $kinds (i32.lt_u (local.get $q) (i32.const 4)))))

;; $uf_inverse(): THE INVERSE OF THE LAST PASS'S NORMAL MATRIX with its ridge, 248 x 248 at UDOUBT5 (referee `u_fit`):
;; column j from the two triangles, its rows j to 244 laid at both places, the rest 0.0; and digest 6 over it.
;;   No result. Reads LB. Writes UDOUBT5, XV.
(func $uf_inverse
  (local $j i32) (local $i i32) (local $p i32)
  (local.set $p (global.get $UDOUBT5))
  (call $m_zero (local.get $p) (i32.const 492032))
  ;; one pass: column j / 8, and in it row i / 8
  (loop $column
    (call $m_zero (i32.add (global.get $UWORK5) (i32.const 0x739580)) (i32.const 1984))  ;; XV
    ;; XV
    (f64.store offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x739580)) (local.get $j)) (f64.const 1.0))
    ;; LB, XV
    (call $uf_triangles
      (i32.add (global.get $UWORK5) (i32.const 0x6C0400)) (i32.add (global.get $UWORK5) (i32.const 0x739580)))
    (local.set $i (local.get $j))
    (loop $row
      (f64.store offset=0 (i32.add (i32.add (local.get $p) (i32.mul (local.get $j) (i32.const 248))) (local.get $i))
        (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x739580)) (local.get $i))))  ;; XV
      (f64.store offset=0 (i32.add (i32.add (local.get $p) (i32.mul (local.get $i) (i32.const 248))) (local.get $j))
        (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x739580)) (local.get $i))))  ;; XV
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br_if $row (i32.lt_u (local.get $i) (i32.const 1960))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 1960))))
  ;; DG0: digest 6
  (i64.store offset=48
    (i32.add (global.get $UWORK5) (i32.const 0x77EE80)) (call $m_fnv (local.get $p) (i32.const 492032))))

;; ---------------------------------------------------------------------------------------------
;; the calls (WHOLE.md B3 and B9)

;; $uf_refuse(code) -> i32: a refusal: WU5's count gains 1 and its why is the code. Result: -1 (referee
;; `Formed::refuse`).
(func $uf_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $WU5) (i32.add (i32.load offset=0 (global.get $WU5)) (i32.const 1)))
  (i32.store offset=4 (global.get $WU5) (local.get $code))
  (i32.const -1))

;; $uf_in(i, most) -> i32: 1 where a fit stands and i is from 0 up and under most; else 0 and code 6 (referee
;; `Formed::within`).
(func $uf_in (param $i i32) (param $most i32) (result i32)
  (if
    (i32.and (i32.ne (i32.load offset=8 (global.get $WU5)) (i32.const 0)) (i32.lt_u (local.get $i) (local.get $most)))
    (then (return (i32.const 1))))
  (drop (call $uf_refuse (i32.const 6)))
  (i32.const 0))

;; $u_unlaid(ret) -> i32: ret as it came; where it is 0, another law is laid and law 6 stands no more. z_law and y_law
;; give their answer through it. Writes stands of WU5.
(func $u_unlaid (param $ret i32) (result i32)
  (if (i32.eqz (local.get $ret)) (then (i32.store offset=12 (global.get $WU5) (i32.const 0))))
  (local.get $ret))

;; $u_fit() -> i32 (export "u_fit"): THE FITS OF LAW 6 (WHOLE.md B3 and B9; referee `Formed::u_fit`): the near third's
;; 245 numbers from the triples' map, the contacts' function from what the whole law leaves of the pairs' map, the
;; inverse that the doubt reads, and record 6 of the law's bank.
;; Result: 0; -1 when refused, by the first code that holds: 1 a scene is live; 5 the bank holds under six records, so
;; z_fit has not run; 11 a map says more rows than its room, 4,096 pairs or 3,072 triples; 3 it says under 137 pairs
;; or 58 triples; 9 the two heads differ from byte 8 to 103, or the pairs' from byte 8 to 87 is not the one y_fit
;; read; 4 a factor has a pivot that is not over 0, or a grid no place with an error that is a number.
;; Reads n5, YMAP5, ZMAP5, JHEAD5, XCON5, records 5 of LBANK5. Writes UWORK5 and YWORK5's work; when all stands UTAB5,
;; UCON5, UDOUBT5, record 6 and the count of LBANK5, fitted; and stands is 0 then, for the law is laid again before a
;; scene.
;; Must not break: a refused call writes its refusal and work that no reading reads. y_fit's SK, LK, FK, YTAB5 and
;; YCON5 stay as they are, for laws 3 to 5 read them.
(func $u_fit (export "u_fit") (result i32)
  (local $n i32) (local $m i32) (local $w i32) (local $g i32) (local $from i32) (local $to i32) (local $rec i32)
  (if (i32.load offset=640 (global.get $HEAD0)) (then (return (call $uf_refuse (i32.const 1)))))  ;; n5
  (if (i32.lt_s (i32.load offset=0 (global.get $LBANK5)) (i32.const 6))  ;; count
    (then (return (call $uf_refuse (i32.const 5)))))
  (local.set $n (i32.load offset=0 (global.get $YMAP5)))
  (local.set $m (i32.load offset=0 (global.get $ZMAP5)))
  (if (i32.or (i32.gt_s (local.get $n) (i32.const 4096)) (i32.gt_s (local.get $m) (i32.const 3072)))
    (then (return (call $uf_refuse (i32.const 11)))))
  (if (i32.or (i32.lt_s (local.get $n) (i32.const 137)) (i32.lt_s (local.get $m) (i32.const 58)))
    (then (return (call $uf_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.and
          (call $uf_same (i32.add (global.get $YMAP5) (i32.const 8)) (i32.add (global.get $ZMAP5) (i32.const 8))
            (i32.const 96))
          (call $uf_same (i32.add (global.get $YMAP5) (i32.const 8)) (i32.add (global.get $JHEAD5) (i32.const 8))
            (i32.const 80))))
    (then (return (call $uf_refuse (i32.const 9)))))
  ;; the triples, and the four squares
  (call $m_zero (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (i32.const 12288))  ;; CN
  (call $uf_lines (global.get $ZMAP5))
  (if (i32.eqz (call $uf_thirds (local.get $m))) (then (return (call $uf_refuse (i32.const 4)))))
  (call $uf_table)
  ;; the pairs, by the grid of the contact's function (9q_fit5y.wat)
  (local.set $w (global.get $YWORK5))
  (call $m_zero (i32.add (local.get $w) (i32.const 0x5B2F00)) (i32.const 1024))
  (call $uf_lines (global.get $YMAP5))
  (call $yf_pairs (local.get $n) (i32.const 1))
  (if (i32.eqz (call $yf_grid (local.get $n))) (then (return (call $uf_refuse (i32.const 4)))))
  (call $yf_closed (local.get $n))
  ;; the pairs' constants from word 64 on, and their ten digests after the triples' eight
  ;; CN: 1
  (f64.store offset=8 (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (f64.convert_i32_s (local.get $n)))
  ;; CN
  (call $m_copy
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (i32.const 512))
    (i32.add (local.get $w) (i32.const 0x5B2F00)) (i32.const 512))
  ;; DG0
  (call $m_copy
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EE80)) (i32.const 64))
    (i32.add (local.get $w) (i32.const 0x5B3100)) (i32.const 80))
  ;; the function's table in YTAB5's form
  ;; CN
  (call $yf_table (local.get $n) (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (i32.const 2048)))
  (call $uf_inverse)
  ;; all stands: the regions that the readings and the pass read
  (call $m_copy (global.get $UTAB5) (i32.add (global.get $UWORK5) (i32.const 0x781A80)) (i32.const 4096))  ;; TN
  (call $m_copy (global.get $UCON5) (i32.add (global.get $UWORK5) (i32.const 0x77EA80)) (i32.const 12288))  ;; CN
  ;; SK, S
  (call $m_copy
    (i32.add (global.get $UWORK5) (i32.const 0x772500)) (i32.add (global.get $UWORK5) (i32.const 0x738DC0))
    (i32.const 1984))
  ;; KT, LT
  (call $m_copy
    (i32.add (global.get $UWORK5) (i32.const 0x764500)) (i32.add (global.get $UWORK5) (i32.const 0x772CC0))
    (i32.shl (local.get $m) (i32.const 3)))
  ;; KP
  (call $m_copy
    (i32.add (global.get $UWORK5) (i32.const 0x76A500)) (i32.add (local.get $w) (i32.const 0x57DB40))
    (i32.shl (local.get $n) (i32.const 3)))
  (call $m_zero (i32.add (global.get $UDOUBT5) (i32.const 0x80000)) (i32.const 3976))  ;; the sums and the frames
  (i32.store offset=8 (global.get $WU5) (i32.const 1))  ;; fitted
  (i32.store offset=12 (global.get $WU5) (i32.const 0))  ;; stands
  ;; record 6: record 5's bytes, then its own five words
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 1952)))
  (call $m_copy (local.get $rec) (i32.add (global.get $LBANK5) (i32.const 1632)) (i32.const 320))
  (i32.store offset=0 (local.get $rec) (i32.const 6))  ;; id
  (i32.store offset=4 (local.get $rec) (i32.const 16284))  ;; cols, without the old charge line of bit 0
  (f64.store offset=288 (local.get $rec) (f64.load offset=472 (global.get $UCON5)))  ;; C6'
  (f64.store offset=304 (local.get $rec) (f64.load offset=88 (global.get $ZMAP5)))  ;; r_s
  (f64.store offset=312 (local.get $rec) (f64.load offset=96 (global.get $ZMAP5)))  ;; b
  (i32.store offset=0 (global.get $LBANK5) (i32.const 7))  ;; count
  (i32.const 0))

;; $uf_same(a, b, n) -> i32: 1 where the n bytes at a are those at b, n a multiple of 8. Reads them.
(func $uf_same (param $a i32) (param $b i32) (param $n i32) (result i32)
  ;; one pass: a word
  (loop $word
    (if (i64.ne (i64.load offset=0 (local.get $a)) (i64.load offset=0 (local.get $b))) (then (return (i32.const 0))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (local.set $b (i32.add (local.get $b) (i32.const 8)))
    (local.set $n (i32.sub (local.get $n) (i32.const 8)))
    (br_if $word (local.get $n)))
  (i32.const 1))

;; $u_law(k, off, fnv) -> i32 (export "u_law"): LAY A LAW, the one of the whole liquid (WHOLE.md B3; referee
;; `Formed::u_law`). For k 6 it is l_law with the mask's low seven bits, and once that is taken the rows and the words
;; of the pass. For any other k it is z_law.
;;   k: the bank's record. off: the columns left out: for k 6 l_law's seven bits, 128 the contacts' function, 256 the
;;   near third, 1,024 the far pull with its third, 4,096 the waves, 8,192 the second round. fnv: the FNV-1a 64 of the
;;   record's 320 bytes.
;; Result: 0; -1 when refused: with code 7 here, off holds another bit, or by l_law or z_law, which count in their own
;; words.
;; Reads record 6, UCON5. Writes what l_law writes, loff, argmin; TERM5's row 7, kind 7 with p3 1.0, by which the pass
;; reads law 6's own numbers, or zeros with bit 128; ZROW5 and JROW5 zeros, and JROW5's first row and JTAB5 the pull
;; of C6' without bit 1,024; WU5's words from off to @152; UFAR5; stands.
;; Must not break: the field's row keeps p2 0.0, no cloud, so no molecule has a term of its own from it (j_own). A
;; refused call leaves the rows that stand.
(func $u_law (export "u_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $rec i32) (local $L f64) (local $ll f64)
  (if (i32.ne (local.get $k) (i32.const 6))
    (then (return (call $z_law (local.get $k) (local.get $off) (local.get $fnv)))))
  (if (i32.and (local.get $off) (i32.xor (i32.const 13823) (i32.const -1)))
    (then (return (call $uf_refuse (i32.const 7)))))
  (if (call $l_law (i32.const 6) (i32.and (local.get $off) (i32.const 127)) (local.get $fnv))
    (then (return (i32.const -1))))
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 1952)))
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.store offset=12 (global.get $XW5) (i32.const 0))  ;; argmin
  (call $m_zero (i32.add (global.get $TERM5) (i32.const 448)) (i32.const 64))
  (if (i32.eqz (i32.and (local.get $off) (i32.const 128)))
    (then
      (call $z_row (i32.add (global.get $TERM5) (i32.const 448)) (i32.const 7) (i32.const 1952)
        (f64.load offset=2056 (global.get $UCON5)) (f64.const 1.0)  ;; the rate
        (f64.sub (f64.load offset=296 (local.get $rec)) (f64.const 2.0)) (f64.load offset=296 (local.get $rec)))))
  (call $m_zero (global.get $ZROW5) (i32.const 64))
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
  (i32.store offset=16 (global.get $WU5) (local.get $off))
  (call $u_law_words (local.get $rec))
  (call $u_table)
  (i32.store offset=12 (global.get $WU5) (i32.const 1))  ;; stands
  (i32.const 0))

;; $u_law_words(rec): THE WORDS OF THE PASS, WU5 @32 to @152 (referee `Formed::law_words`): the reaches 18 and 12
;; bohr, the last wave 0.36 one over bohr, and the numbers of record 6 and of the fit's constants.
;;   rec: record 6. No result. Reads it and UCON5.
(func $u_law_words (param $rec i32)
  (local $w i32)
  (local.set $w (global.get $WU5))
  (f64.store offset=32 (local.get $w) (f64.const 18.0))  ;; RC
  (f64.store offset=40 (local.get $w) (f64.const 14.0))  ;; R1
  (f64.store offset=48 (local.get $w) (f64.const 0.36))  ;; kmax
  (f64.store offset=56 (local.get $w) (f64.load offset=304 (local.get $rec)))  ;; r_s
  (f64.store offset=64 (local.get $w) (f64.load offset=312 (local.get $rec)))  ;; b
  (f64.store offset=72 (local.get $w) (f64.load offset=480 (global.get $UCON5)))  ;; C9
  (f64.store offset=80 (local.get $w) (f64.load offset=88 (local.get $rec)))  ;; q
  (f64.store offset=88 (local.get $w)  ;; w0
    (call $j_weight (f64.load offset=280 (local.get $rec)) (f64.load offset=120 (local.get $rec))
      (f64.load offset=136 (local.get $rec))))
  (call $m_copy (i32.add (local.get $w) (i32.const 96)) (i32.add (local.get $rec) (i32.const 120))
    (i32.const 24))  ;; the arm, the sine, the cosine
  (call $m_copy (i32.add (local.get $w) (i32.const 120)) (i32.add (global.get $UCON5) (i32.const 488))
    (i32.const 24))  ;; the bending along x, y and z
  (f64.store offset=144 (local.get $w) (f64.load offset=32 (local.get $rec)))  ;; unit_e
  (f64.store offset=152 (local.get $w) (f64.div (f64.const 1.0) (f64.load offset=40 (local.get $rec)))))

;; ---------------------------------------------------------------------------------------------
;; the readings. A reading out of its range or before a fit is 0.0 and code 6

;; $u_refused() -> i32 and $u_reason() -> i32 (exports "u_refused", "u_reason"): how many calls of this tier were
;; refused, and the last code. Read WU5.
(func $u_refused (export "u_refused") (result i32)
  (i32.load offset=0 (global.get $WU5)))
(func $u_reason (export "u_reason") (result i32)
  (i32.load offset=4 (global.get $WU5)))

;; $u_const(k) -> f64 (export "u_const"): word k of the constants, k under 128; the header lists them (referee
;; `Formed::u_const`). Reads UCON5.
(func $u_const (export "u_const") (param $k i32) (result f64)
  (if (i32.eqz (call $uf_in (local.get $k) (i32.const 128))) (then (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $UCON5) (i32.shl (local.get $k) (i32.const 3)))))

;; $u_number(j) -> f64 (export "u_number"): word j of the four squares, hartree, j under 468 (referee
;; `Formed::u_number`). Reads UTAB5.
(func $u_number (export "u_number") (param $j i32) (result f64)
  (if (i32.eqz (call $uf_in (local.get $j) (i32.const 468))) (then (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $UTAB5) (i32.shl (local.get $j) (i32.const 3)))))

;; $u_hash() -> i64 (export "u_hash"): THE LAW'S HASH: one FNV-1a 64 over UTAB5, UCON5 and record 6 (referee
;; `Formed::u_hash`). Reads them.
(func $u_hash (export "u_hash") (result i64)
  (call $m_fnv_on
    (call $m_fnv_on (call $m_fnv (global.get $UTAB5) (i32.const 4096)) (global.get $UCON5) (i32.const 12288))
    (i32.add (global.get $LBANK5) (i32.const 1952)) (i32.const 320)))

;; $u_left(w, i) -> f64 (export "u_left"): the error of row i left out of the last fit, hartree: of the triples for w
;; 0, of the pairs, times the pair's weight, for any other (referee `Formed::u_left`). Reads KT, KP, UCON5's counts.
(func $u_left (export "u_left") (param $w i32) (param $i i32) (result f64)
  (if (i32.eqz
        (call $uf_in (local.get $i)
          (i32.trunc_f64_s
            (select (f64.load offset=8 (global.get $UCON5)) (f64.load offset=0 (global.get $UCON5)) (local.get $w)))))
    (then (return (f64.const 0.0))))
  ;; KP, KT
  (f64.load offset=0
    (i32.add
      (select
        (i32.add (global.get $UWORK5) (i32.const 0x76A500)) (i32.add (global.get $UWORK5) (i32.const 0x764500))
        (local.get $w))
      (i32.shl (local.get $i) (i32.const 3)))))

;; $u_pair(i) -> f64 (export "u_pair"): LAW 6'S OWN READING OF ROW i OF THE PAIRS' MAP, hartree (referee
;; `Formed::u_pair`): (((U + G) - pull) + own) + the function, the row's 136 sums times their numbers, rising.
;;   i: any of the 4,096 rows. Reads the row, XCON5, UTAB5, UCON5's table. Writes BO, ME, PT and y_doubt's row.
(func $u_pair (export "u_pair") (param $i i32) (result f64)
  (local $row i32) (local $w i32) (local $p i32) (local $j i32) (local $e f64) (local $cut f64)
  (if (i32.eqz (call $uf_in (local.get $i) (i32.const 4096))) (then (return (f64.const 0.0))))
  (local.set $row (i32.add (i32.add (global.get $YMAP5) (i32.const 128)) (i32.mul (local.get $i) (i32.const 176))))
  (call $uf_lines (global.get $YMAP5))
  (call $uf_parts (local.get $row) (global.get $UTAB5))
  (local.set $w (global.get $YWORK5))
  (local.set $cut (f64.load offset=80 (global.get $YMAP5)))
  (drop (call $yf_contacts (local.get $row) (i32.add (local.get $w) (i32.const 0x5B25C0)) (local.get $cut)))
  (call $yf_monomials (i32.add (local.get $w) (i32.const 0x5B25C0)) (f64.load offset=2056 (global.get $UCON5))
    (local.get $cut) (i32.add (local.get $w) (i32.const 0x5B2180)))
  ;; one pass: number j, 34 a power, whose place is 64 + 544 (k >> 1) + 16 m + 8 (k & 1), k the power less 1
  (loop $number
    (local.set $p (i32.div_u (local.get $j) (i32.const 34)))
    (local.set $e
      (f64.add (local.get $e)
        (f64.mul
          (f64.load offset=2112
            (i32.add
              (i32.add (global.get $UCON5) (i32.mul (i32.shr_u (local.get $p) (i32.const 1)) (i32.const 544)))
              (i32.add (i32.shl (i32.rem_u (local.get $j) (i32.const 34)) (i32.const 4))
                (i32.shl (i32.and (local.get $p) (i32.const 1)) (i32.const 3)))))
          (f64.load offset=0x5B2180 (i32.add (local.get $w) (i32.shl (local.get $j) (i32.const 3)))))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $number (i32.lt_u (local.get $j) (i32.const 136))))
  (local.set $p (i32.add (global.get $UWORK5) (i32.const 0x786280)))  ;; PT
  (f64.add
    (f64.add
      (f64.sub (f64.add (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)))
        (f64.load offset=16 (local.get $p)))
      (f64.load offset=24 (local.get $p)))
    (local.get $e)))

;; $u_third(i) -> f64 (export "u_third"): LAW 6'S OWN READING OF ROW i OF THE TRIPLES' MAP, hartree (referee
;; `Formed::u_third`): the near third, the 245 columns times their numbers in rising order, and the bending's third.
;; The far third is not in it.
;;   i: any of the 3,072 rows. Reads the row, UTAB5. Writes BO, ME, BT, VS.
(func $u_third (export "u_third") (param $i i32) (result f64)
  (local $e f64) (local $q i32) (local $k i32) (local $len i32) (local $corner i32) (local $m i32) (local $n i32)
  (local $wide i32) (local $v i32) (local $t i32)
  (if (i32.eqz (call $uf_in (local.get $i) (i32.const 3072))) (then (return (f64.const 0.0))))
  (call $uf_lines (global.get $ZMAP5))
  (call $uf_meet (i32.add (i32.add (global.get $ZMAP5) (i32.const 128)) (i32.shl (local.get $i) (i32.const 8)))
    (i32.const 3))
  (local.set $v (i32.add (global.get $UWORK5) (i32.const 0x782A80)))  ;; VS
  (call $uf_columns (local.get $v))
  (local.set $t (global.get $UTAB5))
  ;; one pass: kind q, as $uf_table lays it
  (loop $kinds
    (local.set $k (call $uf_kind (local.get $q)))
    (local.set $len (i32.and (local.get $k) (i32.const 255)))
    (local.set $wide (i32.and (i32.add (local.get $len) (i32.const 8)) (i32.const -16)))
    (local.set $corner
      (select (i32.const -1) (i32.and (i32.shr_u (local.get $k) (i32.const 8)) (i32.const 255))
        (i32.eq (local.get $q) (i32.const 3))))
    (local.set $m (i32.const 0))
    ;; one pass: row m / 8 at t, and in it column n / 8 from m up
    (loop $row
      (local.set $n (local.get $m))
      (loop $column
        (if (i32.eqz (i32.and (i32.eq (local.get $m) (local.get $corner)) (i32.eq (local.get $n) (local.get $m))))
          (then
            (local.set $e
              (f64.add (local.get $e)
                (f64.mul
                  (f64.load offset=0 (i32.add (local.get $t) (local.get $n))) (f64.load offset=0 (local.get $v)))))
            (local.set $v (i32.add (local.get $v) (i32.const 8)))))
        (local.set $n (i32.add (local.get $n) (i32.const 8)))
        (br_if $column (i32.lt_u (local.get $n) (local.get $len))))
      (local.set $t (i32.add (local.get $t) (local.get $wide)))
      (local.set $m (i32.add (local.get $m) (i32.const 8)))
      (br_if $row (i32.lt_u (local.get $m) (local.get $len))))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br_if $kinds (i32.lt_u (local.get $q) (i32.const 4))))
  (f64.add (local.get $e) (call $uf_bent_third)))

;; ---------------------------------------------------------------------------------------------
;; the doubt (WHOLE.md B10; fit5u.rs, part 12)

;; $uf_slope(v, to, own): what one molecule adds to the slopes on the 245 numbers (referee `Formed::slopes`): v_a v_b,
;; and half of it where a is b. With own 1 it is what the molecule gathers of one partner, and it goes off, for a
;; contact's a alone.
;;   v: 40 f64. to: the 245. own: 0 or 1. No result.
(func $uf_slope (param $v i32) (param $to i32) (param $own i32)
  (local $q i32) (local $k i32) (local $m i32) (local $n i32) (local $end i32) (local $field i32) (local $corner i32)
  (local $t f64)
  ;; one pass: kind q
  (loop $kinds
    (local.set $k (call $uf_kind (local.get $q)))
    (local.set $m (i32.shr_u (local.get $k) (i32.const 16)))
    (local.set $end (i32.add (local.get $m) (i32.and (local.get $k) (i32.const 255))))
    (local.set $field (i32.add (local.get $m) (i32.and (i32.shr_u (local.get $k) (i32.const 8)) (i32.const 255))))
    (local.set $corner (select (i32.const -1) (local.get $field) (i32.eq (local.get $q) (i32.const 3))))
    ;; one pass: the word at m, and in it the word at n
    (loop $row
      (local.set $n (local.get $m))
      (loop $column
        (if (i32.eqz (i32.and (i32.eq (local.get $m) (local.get $corner)) (i32.eq (local.get $n) (local.get $m))))
          (then
            (local.set $t
              (f64.mul (f64.load offset=0 (i32.add (local.get $v) (local.get $m)))
                (f64.load offset=0 (i32.add (local.get $v) (local.get $n)))))
            (if (i32.eq (local.get $m) (local.get $n))
              (then (local.set $t (f64.mul (f64.const 0.5) (local.get $t)))))
            (if (i32.eqz (local.get $own))
              (then (call $uf_join (local.get $to) (local.get $t)))
              (else
                (if (i32.lt_u (local.get $m) (local.get $field))
                  (then
                    (f64.store offset=0 (local.get $to)
                      (f64.sub (f64.load offset=0 (local.get $to)) (local.get $t)))))))
            (local.set $to (i32.add (local.get $to) (i32.const 8)))))
        (local.set $n (i32.add (local.get $n) (i32.const 8)))
        (br_if $column (i32.lt_u (local.get $n) (local.get $end))))
      (local.set $m (i32.add (local.get $m) (i32.const 8)))
      (br_if $row (i32.lt_u (local.get $m) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br_if $kinds (i32.lt_u (local.get $q) (i32.const 4)))))

;; $uf_slopes(n, to): THE SLOPES OF THE NEAR THIRD'S ENERGY of the frame in R5 on the 245 numbers, hartree a number
;; (referee `Formed::slopes`): a look of the whole field, then molecule by molecule, then what each of a near pair's
;; two gathers from the other off.
;;   n: n5. to: 248 f64. No result. Reads R5, side5, WU5. Writes the regions of a look (9g_whole5.wat,
;;   9h_answer5.wat).
(func $uf_slopes (param $n i32) (param $to i32)
  (local $p i32) (local $end i32)
  (call $m_zero (local.get $to) (i32.const 1984))
  (call $u_sites (local.get $n))
  (drop (call $u_fields (local.get $n) (f64.const 1.0) (f64.const 1.0)))
  (drop (call $u_waves (local.get $n)))
  (call $u_gather (local.get $n))
  (local.set $p (global.get $UGATH5))
  (local.set $end (i32.add (local.get $p) (i32.mul (local.get $n) (i32.const 640))))
  ;; one pass: a molecule
  (loop $molecule
    (call $uf_slope (local.get $p) (local.get $to) (i32.const 0))
    (local.set $p (i32.add (local.get $p) (i32.const 640)))
    (br_if $molecule (i32.lt_u (local.get $p) (local.get $end))))
  (local.set $p (global.get $UPHI5))
  (local.set $end
    (i32.add (local.get $p) (i32.mul (i32.load offset=28 (global.get $WU5)) (i32.const 640))))  ;; the near pairs
  (block $none
    ;; one pass: a near pair, its first molecule and its second. A frame can have none
    (loop $pair
      (br_if $none (i32.ge_u (local.get $p) (local.get $end)))
      (call $uf_slope (local.get $p) (local.get $to) (i32.const 1))
      (call $uf_slope (i32.add (local.get $p) (i32.const 320)) (local.get $to) (i32.const 1))
      (local.set $p (i32.add (local.get $p) (i32.const 640)))
      (br $pair))))

;; $uf_spread(n, t, side): the frame kept in ZR into R5, each molecule moved by t times its centre of mass, and the
;; side times 1 + t (referee `Formed::u_watch`): r + (t c), c = ((mo O) + (mh (H1 + H2))) / (mo + (2 mh)).
;;   n: n5. t: the spread. side: the frame's side, angstrom. No result. Writes R5, side5.
(func $uf_spread (param $n i32) (param $t f64) (param $side f64)
  (local $from i32) (local $to i32) (local $end i32) (local $c i32) (local $a i32) (local $s i32) (local $x f64)
  (local $all f64)
  (local.set $from (global.get $UWORK5))  ;; ZR
  (local.set $to (global.get $R5))
  (local.set $end (i32.add (local.get $from) (i32.mul (local.get $n) (i32.const 72))))
  (local.set $all (f64.add (global.get $m_MO) (f64.mul (f64.const 2.0) (global.get $m_MH))))
  ;; one pass: a molecule, and in it component c / 8, and in it site s / 24
  (loop $molecule
    (local.set $c (i32.const 0))
    (loop $part
      (local.set $a (i32.add (local.get $from) (local.get $c)))
      (local.set $x
        (f64.mul (local.get $t)
          (f64.div
            (f64.add (f64.mul (global.get $m_MO) (f64.load offset=0 (local.get $a)))
              (f64.mul (global.get $m_MH)
                (f64.add (f64.load offset=24 (local.get $a)) (f64.load offset=48 (local.get $a)))))
            (local.get $all))))
      (local.set $s (i32.const 0))
      (loop $site
        (f64.store offset=0 (i32.add (i32.add (local.get $to) (local.get $c)) (local.get $s))
          (f64.add (f64.load offset=0 (i32.add (local.get $a) (local.get $s))) (local.get $x)))
        (local.set $s (i32.add (local.get $s) (i32.const 24)))
        (br_if $site (i32.lt_u (local.get $s) (i32.const 72))))
      (local.set $c (i32.add (local.get $c) (i32.const 8)))
      (br_if $part (i32.lt_u (local.get $c) (i32.const 24))))
    (local.set $from (i32.add (local.get $from) (i32.const 72)))
    (local.set $to (i32.add (local.get $to) (i32.const 72)))
    (br_if $molecule (i32.lt_u (local.get $from) (local.get $end))))
  (f64.store offset=648 (global.get $HEAD0)  ;; side5
    (f64.mul (local.get $side) (f64.add (f64.const 1.0) (local.get $t)))))

;; $u_watch() -> i32 (export "u_watch"): THE PRESENT FRAME JOINS THE WATCH (WHOLE.md B10; referee `Formed::u_watch`):
;; the slopes of the near third's energy a molecule, kJ/mol, and those of its push, MPa, by a spread of 0.4% each way.
;; Result: 1; 0 with code 10 where law 6 is not laid or no molecule lives.
;; Reads R5, side5, WU5, the masses. Writes UDOUBT5's sums and frames, ZR, W0 to W2, a look's regions.
;; Must not break: R5, side5 and WU5's words are put back as they stood. The push is minus the energy's slope on the
;; volume, which gains three times the spread; the volume is the side's square times the thickness of an even slab
;; with the oxygens' spread along z.
(func $u_watch (export "u_watch") (result i32)
  (local $n i32) (local $side f64) (local $of f64) (local $i i32) (local $end i32) (local $x f64) (local $mean f64)
  (local $var f64) (local $by f64) (local $unit f64) (local $p i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.or (i32.eqz (local.get $n)) (i32.eqz (i32.load offset=12 (global.get $WU5))))  ;; stands
    (then (drop (call $uf_refuse (i32.const 10))) (return (i32.const 0))))
  (local.set $side (f64.load offset=648 (global.get $HEAD0)))
  (call $m_copy (i32.add (global.get $UWORK5) (i32.const 0x786300)) (global.get $WU5) (i32.const 256))  ;; KW
  (call $m_copy (global.get $UWORK5) (global.get $R5) (i32.mul (local.get $n) (i32.const 72)))  ;; ZR
  (call $uf_slopes (local.get $n) (i32.add (global.get $UWORK5) (i32.const 0x783240)))  ;; W0
  (call $uf_spread (local.get $n) (f64.const 0.004) (local.get $side))
  (call $uf_slopes (local.get $n) (i32.add (global.get $UWORK5) (i32.const 0x783A00)))  ;; W1
  (call $uf_spread (local.get $n) (f64.const -0.004) (local.get $side))
  (call $uf_slopes (local.get $n) (i32.add (global.get $UWORK5) (i32.const 0x7841C0)))  ;; W2
  (call $m_copy (global.get $R5) (global.get $UWORK5) (i32.mul (local.get $n) (i32.const 72)))  ;; ZR
  (f64.store offset=648 (global.get $HEAD0) (local.get $side))
  (call $m_copy (global.get $WU5) (i32.add (global.get $UWORK5) (i32.const 0x786300)) (i32.const 256))  ;; KW
  ;; the volume. One pass: an oxygen's height; then one: its square from the mean
  (local.set $of (f64.convert_i32_s (local.get $n)))
  (local.set $i (global.get $R5))
  (local.set $end (i32.add (local.get $i) (i32.mul (local.get $n) (i32.const 72))))
  (loop $height
    (local.set $mean (f64.add (local.get $mean) (f64.load offset=16 (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 72)))
    (br_if $height (i32.lt_u (local.get $i) (local.get $end))))
  (local.set $mean (f64.div (local.get $mean) (local.get $of)))
  (local.set $i (global.get $R5))
  (loop $apart
    (local.set $x (f64.sub (f64.load offset=16 (local.get $i)) (local.get $mean)))
    (local.set $var (f64.add (local.get $var) (f64.mul (local.get $x) (local.get $x))))
    (local.set $i (i32.add (local.get $i) (i32.const 72)))
    (br_if $apart (i32.lt_u (local.get $i) (local.get $end))))
  (local.set $unit (f64.load offset=144 (global.get $WU5)))
  (local.set $by
    (f64.div (f64.mul (local.get $unit) (f64.const 0x1.9f2280139a813p+10))
      (f64.mul (f64.mul (f64.const 2.0) (f64.const 0.004))
        (f64.mul (f64.const 3.0)
          (f64.mul (f64.mul (local.get $side) (local.get $side))
            (f64.sqrt (f64.mul (f64.const 12.0) (f64.div (local.get $var) (local.get $of)))))))))
  ;; one pass: number i / 8
  (local.set $p (i32.add (global.get $UDOUBT5) (i32.const 0x80000)))
  (local.set $i (i32.const 0))
  (loop $number
    (call $uf_join (i32.add (local.get $p) (local.get $i))
      ;; W0
      (f64.mul
        (f64.div
          (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x783240)) (local.get $i)))
          (local.get $of))
        (local.get $unit)))
    (f64.store offset=1984 (i32.add (local.get $p) (local.get $i))
      (f64.sub (f64.load offset=1984 (i32.add (local.get $p) (local.get $i)))
        (f64.mul
          ;; W1, W2
          (f64.sub
            (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x783A00)) (local.get $i)))
            (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x7841C0)) (local.get $i))))
          (local.get $by))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $i) (i32.const 1984))))
  (f64.store offset=3968 (local.get $p) (f64.add (f64.load offset=3968 (local.get $p)) (f64.const 1.0)))
  (i32.const 1))

;; $uf_times(v, to): THE INVERSE TIMES v, its columns rising (referee `Formed::times`): 248 f64 at to, two a vector.
;;   v: 245 f64. No result. Reads UDOUBT5.
(func $uf_times (param $v i32) (param $to i32)
  (local $j i32) (local $p i32) (local $i i32) (local $x v128)
  (call $m_zero (local.get $to) (i32.const 1984))
  (local.set $p (global.get $UDOUBT5))
  ;; one pass: column j / 8, and in it rows i / 8 and the next
  (loop $column
    (local.set $x (v128.load64_splat offset=0 (i32.add (local.get $v) (local.get $j))))
    (local.set $i (i32.const 0))
    (loop $rows
      (v128.store offset=0 (i32.add (local.get $to) (local.get $i))
        (f64x2.add (v128.load offset=0 (i32.add (local.get $to) (local.get $i)))
          (f64x2.mul (v128.load offset=0 (i32.add (local.get $p) (local.get $i))) (local.get $x))))
      (local.set $i (i32.add (local.get $i) (i32.const 16)))
      (br_if $rows (i32.lt_u (local.get $i) (i32.const 1984))))
    (local.set $p (i32.add (local.get $p) (i32.const 1984)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 1960)))))

;; $uf_along(a, b) -> f64: the sum of the products of the 245 at a and at b from +0.0, rising (referee
;; `Formed::along`). Reads them.
(func $uf_along (param $a i32) (param $b i32) (result f64)
  (local $j i32) (local $x f64)
  ;; one pass: number j / 8
  (loop $number
    (local.set $x
      (f64.add (local.get $x)
        (f64.mul (f64.load offset=0 (i32.add (local.get $a) (local.get $j)))
          (f64.load offset=0 (i32.add (local.get $b) (local.get $j))))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $j) (i32.const 1960))))
  (local.get $x))

;; $uf_watched(p, to): the mean of the watched slopes in the fit's scales, (s sum) / frames (referee
;; `Formed::watched`): of the energy for p 0, of the push for p 1. to: 248 f64. No result. Reads UDOUBT5's sums, SK.
(func $uf_watched (param $p i32) (param $to i32)
  (local $j i32) (local $from i32) (local $of f64)
  (local.set $from (i32.add (global.get $UDOUBT5) (i32.const 0x80000)))
  (local.set $of (f64.load offset=3968 (local.get $from)))
  (local.set $from (i32.add (local.get $from) (i32.mul (local.get $p) (i32.const 1984))))
  ;; one pass: number j / 8
  (loop $number
    (f64.store offset=0 (i32.add (local.get $to) (local.get $j))
      (f64.div
        ;; SK
        (f64.mul (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x772500)) (local.get $j)))
          (f64.load offset=0 (i32.add (local.get $from) (local.get $j))))
        (local.get $of)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $j) (i32.const 1984)))))

;; $uf_frames() -> i32: 1 where a frame is watched; else 0 and code 10. Reads UDOUBT5's frames.
(func $uf_frames (result i32)
  (if (f64.ne (f64.load offset=3968 (i32.add (global.get $UDOUBT5) (i32.const 0x80000))) (f64.const 0.0))
    (then (return (i32.const 1))))
  (drop (call $uf_refuse (i32.const 10)))
  (i32.const 0))

;; $u_doubt(p) -> f64 (export "u_doubt"): THE DOUBT OF THE WATCHED LIQUID (WHOLE.md B10; referee `Formed::u_doubt`):
;; the root of w P w, w the watched mean in the fit's scales and P the inverse: of the energy a molecule for p 0,
;; kJ/mol, of the push for p 1, MPa. 0.0 with code 6 for another p, with code 10 where no frame is watched.
;; Reads UDOUBT5, SK. Writes W0, W1.
(func $u_doubt (export "u_doubt") (param $p i32) (result f64)
  (if (i32.eqz (call $uf_in (local.get $p) (i32.const 2))) (then (return (f64.const 0.0))))
  (if (i32.eqz (call $uf_frames)) (then (return (f64.const 0.0))))
  (call $uf_watched (local.get $p) (i32.add (global.get $UWORK5) (i32.const 0x783240)))  ;; W0
  ;; W0, W1
  (call $uf_times
    (i32.add (global.get $UWORK5) (i32.const 0x783240)) (i32.add (global.get $UWORK5) (i32.const 0x783A00)))
  ;; W0, W1
  (f64.sqrt
    (call $uf_along
      (i32.add (global.get $UWORK5) (i32.const 0x783240)) (i32.add (global.get $UWORK5) (i32.const 0x783A00)))))

;; $uf_asked(at): the triple in row at of the map as a row of the fit, a, into VS: over the weight of its shell in the
;; third pass, times the scales; and the inverse times it, u, into UA (referee `Formed::asked`). No result.
;;   Reads the row's places, UCON5's words 34 to 40, SK, UDOUBT5. Writes BO, ME, VS, UA.
(func $uf_asked (param $at i32)
  (local $row i32) (local $g f64) (local $j i32) (local $v i32)
  (local.set $row (i32.add (i32.add (global.get $ZMAP5) (i32.const 128)) (i32.shl (local.get $at) (i32.const 8))))
  (call $uf_lines (global.get $ZMAP5))
  (call $uf_meet (local.get $row) (i32.const 3))
  (local.set $v (i32.add (global.get $UWORK5) (i32.const 0x782A80)))  ;; VS
  (call $uf_columns (local.get $v))
  (local.set $g
    (f64.load offset=272 (i32.add (global.get $UCON5) (i32.shl (call $uf_shell (local.get $row)) (i32.const 3)))))
  ;; one pass: number j / 8
  (loop $number
    (f64.store offset=0 (i32.add (local.get $v) (local.get $j))
      (f64.mul (f64.div (f64.load offset=0 (i32.add (local.get $v) (local.get $j))) (local.get $g))
        (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x772500)) (local.get $j)))))  ;; SK
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $j) (i32.const 1984))))
  (call $uf_times (local.get $v) (i32.add (global.get $UWORK5) (i32.const 0x784980))))  ;; UA

;; $u_gain_of(at) -> f64 (export "u_gain"): WHAT A THIRD TAKES OFF THE DOUBT (WHOLE.md B10; referee `Formed::u_gain`):
;; off the sum of the two squares, the energy's over 0.2 kJ/mol and the push's over 10 MPa, once the triple in row at
;; of the map is solved: (((w0 u) / 0.2)^2 + ((w1 u) / 10)^2) / (1 + a u).
;;   at: any of the 3,072 rows; its places alone are read. 0.0 with code 6 or 10. Writes VS, UA, W0.
(func $u_gain_of (export "u_gain") (param $at i32) (result f64)
  (local $e f64) (local $p f64)
  (if (i32.eqz (call $uf_in (local.get $at) (i32.const 3072))) (then (return (f64.const 0.0))))
  (if (i32.eqz (call $uf_frames)) (then (return (f64.const 0.0))))
  (call $uf_asked (local.get $at))
  (call $uf_watched (i32.const 0) (i32.add (global.get $UWORK5) (i32.const 0x783240)))  ;; W0
  ;; W0, UA
  (local.set $e
    (f64.div
      (call $uf_along
        (i32.add (global.get $UWORK5) (i32.const 0x783240)) (i32.add (global.get $UWORK5) (i32.const 0x784980)))
      (f64.const 0.2)))
  (call $uf_watched (i32.const 1) (i32.add (global.get $UWORK5) (i32.const 0x783240)))  ;; W0
  ;; W0, UA
  (local.set $p
    (f64.div
      (call $uf_along
        (i32.add (global.get $UWORK5) (i32.const 0x783240)) (i32.add (global.get $UWORK5) (i32.const 0x784980)))
      (f64.const 10.0)))
  (f64.div
    (f64.add (f64.mul (local.get $e) (local.get $e)) (f64.mul (local.get $p) (local.get $p)))
    ;; VS, UA
    (f64.add
      (f64.const 1.0)
      (call $uf_along
        (i32.add (global.get $UWORK5) (i32.const 0x782A80)) (i32.add (global.get $UWORK5) (i32.const 0x784980))))))

;; $u_enter(at) -> i32 (export "u_enter"): THAT TRIPLE JOINS THE FIT'S ROWS, its answer not known (WHOLE.md B10;
;; referee `Formed::u_enter`): the inverse less (u u) / (1 + a u), two rows a vector.
;;   at: any of the 3,072 rows. Result: 0; -1 with code 6. Reads what $uf_asked reads. Writes UDOUBT5, VS, UA.
;; Must not break: the numbers and the constants stay the last fit's; the next u_fit forms the inverse anew.
(func $u_enter (export "u_enter") (param $at i32) (result i32)
  (local $p i32) (local $j i32) (local $i i32) (local $x v128) (local $d v128) (local $u i32)
  (if (i32.eqz (call $uf_in (local.get $at) (i32.const 3072))) (then (return (i32.const -1))))
  (call $uf_asked (local.get $at))
  (local.set $u (i32.add (global.get $UWORK5) (i32.const 0x784980)))  ;; UA
  ;; VS
  (local.set $d
    (f64x2.splat
      (f64.add (f64.const 1.0) (call $uf_along (i32.add (global.get $UWORK5) (i32.const 0x782A80)) (local.get $u)))))
  (local.set $p (global.get $UDOUBT5))
  ;; one pass: column j / 8, and in it rows i / 8 and the next
  (loop $column
    (local.set $x (v128.load64_splat offset=0 (i32.add (local.get $u) (local.get $j))))
    (local.set $i (i32.const 0))
    (loop $rows
      (v128.store offset=0 (i32.add (local.get $p) (local.get $i))
        (f64x2.sub (v128.load offset=0 (i32.add (local.get $p) (local.get $i)))
          (f64x2.div (f64x2.mul (local.get $x) (v128.load offset=0 (i32.add (local.get $u) (local.get $i))))
            (local.get $d))))
      (local.set $i (i32.add (local.get $i) (i32.const 16)))
      (br_if $rows (i32.lt_u (local.get $i) (i32.const 1984))))
    (local.set $p (i32.add (local.get $p) (i32.const 1984)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 1984))))
  (i32.const 0))
