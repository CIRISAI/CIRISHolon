;; =====================================================================================================
;; 9v_count5.wat -- tier S5c, the count with the walk's step right: the walk's own motions heard, and
;; weighed by the count of h nu at each spring's own frequency.
;; =====================================================================================================
;;
;; A FORK of src_s5n/9v_count5.wat (tier S5n, briefs/COUNT.md), which stays as it is. What differs is named S5c or
;; STEP.md below: the word of the step, $u_turn, $u_weigh, $u_step, $u_heat, kind 5 of $u_read, and one line of
;; $u_start. Every other function is S5n's text.
;;
;; WHAT IT IS (the frame's words).
;;   A molecule of the window travels and turns, and most of it is to and fro. This fragment listens. At every second
;;   step it writes down six numbers a molecule: how fast it travels along three axes, and how fast it turns about its
;;   own three. It keeps the last 256 of these readings, and it holds every second one against each of them. What
;;   agrees with itself a while later is a to and fro, and from the agreements comes the share of the heat at each
;;   frequency. A to and fro takes its heat in whole counts and never holds less than half of one. The last call
;;   weighs each share by that count.
;;   A walk goes in steps, and a step swings a spring a little faster than the spring is and holds it a little
;;   hotter. So the call first takes each heard frequency back to the spring's own, and each heard share back to
;;   the spring's one share (briefs/STEP.md).
;;
;; WHY IT EXISTS.
;;   The walk moves its nuclei as classical bodies, and a classical body holds heat at every frequency alike
;;   (briefs/COUNT.md). The heats, the free energies and the melting point that the bench reads from the walk take
;;   from here what the count adds to them. Tests G1 to G6, gate5c.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   CIRISHolon/Count.lean, the bounds of the four functions that $u_weigh reads: the free energy ln(sinh h / h) lies
;;   over 0 and at or under h^2 / 6, the energy is at least half a count, and the heat lies between 0 and 1.
;;
;; SPEC.    engine/kernel/briefs/COUNT.md, B2 to B8, and engine/kernel/briefs/STEP.md, B2 to B6.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/count5.rs, on `Mirror`: `u_steps`, `u_take`, `u_power`,
;;          `u_wave`, `u_width`, `u_action`, `u_taken`, `u_refusals`, `u_why`, `u_digest`; and count5c.rs beside it:
;;          `c_start`, `c_step`, `c_count`, `c_read`, `c_heat` for u_start, u_step, u_count, u_read, u_heat, and
;;          `turn`. Bit for bit.
;;
;; MEMORY IT OWNS. One address, the global $UW5 of 00_memory.wat; every offset below is from it.
;;   0x0       512 bytes, the words: refusals i32 @0, why i32 @4, gap i32 @8 (the steps from a reading to the next),
;;             on i32 @12, n i32 @16 (the molecules named), since i32 @20 (the steps after the last reading),
;;             taken i64 @24 (the readings since the start), action f64 @32 (the unit of action, kJ/mol ps),
;;             one over the moments about x, y, z f64 @40 @48 @56, the moments @64 @72 @80 (amu angstrom^2),
;;             the oxygen's depth under the centre on z @88, the hydrogens' height over it @96 and their reach along
;;             x @104 (angstrom), the walk's steps5 at the last step heard i64 @112, the last count's temperature
;;             f64 @120, the results @128: five motions of five f64 (travel, turning about x, y, z, the whole; kinds 0
;;             to 4 of u_read), one over the molecule's mass f64 @328, the time between two readings f64 @336 (ps),
;;             the scene's n5 at the start i32 @344; S5c's: the step f64 @352 (ps), the heats of travel, the
;;             turnings about x, y, z and the whole, five f64 @360, and the first order that the walk's own pushes
;;             show, the same five, five f64 @400
;;   0x200     4,800 bytes, 1,200 i32: the molecules named, ascending
;;   0x1800    10,240 bytes, 256 rows of 40: the sums of the products k readings apart, travel's f64 @0, the turnings'
;;             about x, y, z @8 @16 @24, and the products in them i64 @32
;;   0x4000    16,384 bytes, 2,048 f64: the cosines of pi m / 1024
;;   0x8000    32,768 bytes, 1,024 rows of four f64: the shares at a frequency, travel's and the turnings'
;;   0x10000   14,745,600 bytes, 256 rows: the readings. A row holds 96 bytes for every two molecules, six v128:
;;             travel along x, y, z and turning about x, y, z, the two molecules in the two lanes. An odd last
;;             molecule has 0.0 beside it. A row is as long as the molecules named need, 57,600 bytes at the most.
;;   Memory read and owned by others: n5 @640 and steps5 @672 of $HEAD0, $R5, $V5, $MTYPE5, row 0 of $MOLTYPE5,
;;   llaw of $LW5, the records of $LBANK5, and $EXP4 through $l_exp and $xf_ln.
;;
;; CALLS.     $k_steps (9i_bench5.wat), $l_row_bad and $l_exp (9k_law5.wat), $xf_ln (9w_fit5.wat), $m_zero, $m_fnv,
;;            $m_fnv_on, $m_mass, $m_mtot (99_water5.wat); globals $m_KB, $m_ACCEL, $m_DT.
;; CALLED BY. none.
;; EXPORTS.   u_start, u_step, u_steps, u_take, u_count, u_read, u_heat, u_power, u_wave, u_width, u_action,
;;            u_taken, u_refusals, u_why, u_digest.
;; CERTIFIED. pins5c.json, gate5c.mjs, plants5c.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No word of the walk is written here: u_steps moves it by $k_steps alone. A reading's sums run over the molecules
;;   ascending in two lanes, each from +0.0, the lanes added at the end. The shares are summed with k ascending, and
;;   the weights with the frequency ascending. With the step's word at zero the count is S5n's by bits, and the ten
;;   words from @360 are zero.
;;
;; CONSTANTS.
;;   0x1.c7b8dcf4623d1p+10 = 1822.888486, the electron masses in one mass unit, measured, the atom's tier's
;;            (engine/crates/holon-chem/src/elements.rs, M_E_PER_U).
;;   0x1.921fb54442d18p+1 = 3.141592653589793, the nearest double to pi.
;;   0x1.eb2e121143820p-6 = 0.0299792458, the speed of light, centimetres a picosecond, exact by the metre.
;;   256 rows, 1,024 frequencies, 2,048 parts of a circle, 1,200 names (COUNT.md B2). 512 readings, two rings, before
;;   a count is given. 1.0 and 10000.0, the temperatures a count takes, kelvin.
;;   0.5, 2.0, 3.0, 6.0, 24.0  the numbers of the count's own formulas (COUNT.md B7 and choice 3).
;;   12       the terms of the sine's and of the cosine's sum (STEP.md B5): a quarter turn to the last bit.
;; =====================================================================================================

(global $u_ME f64 (f64.const 0x1.c7b8dcf4623d1p+10))
(global $u_PI f64 (f64.const 0x1.921fb54442d18p+1))
(global $u_LIGHT f64 (f64.const 0x1.eb2e121143820p-6))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $u_refuse(code) -> i32: count a refused call and keep its code (COUNT.md B3, B5, B7; referee `Mirror::urefuse`).
;;   code: 1 no rigid water, 2 the gap, 3 none named or over 1,200, 4 a bound, 5 no start that holds for the walk as
;;   it stands, 6 the temperature, 7 fewer than 512 readings, 8 law 0, 9 a motion without heat, 10 a step under 0,
;;   over the time between two readings, or no number.
;; Result: -1. Reads and writes refusals; writes why.
(func $u_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $UW5) (i32.add (i32.load offset=0 (global.get $UW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $UW5) (local.get $code))  ;; why
  (i32.const -1))

;; $u_row_bytes() -> i32: the bytes of a row of the ring, 96 for every two molecules named, an odd last one counted as
;; two (referee `Count::row_words`, in doubles). Reads n.
(func $u_row_bytes (result i32)
  (i32.mul (i32.shr_u (i32.add (i32.load offset=16 (global.get $UW5)) (i32.const 1)) (i32.const 1)) (i32.const 96)))

;; $u_row_at(k) -> i32: the address of the ring's row k mod 256. Reads n.
(func $u_row_at (param $k i32) (result i32)
  (i32.add (i32.add (global.get $UW5) (i32.const 0x10000))
    (i32.mul (i32.and (local.get $k) (i32.const 255)) (call $u_row_bytes))))

;; $u_no_water() -> i32: 1 unless the scene is of rigid waters alone, type 0, whose two arms are of one length and
;; whose two hydrogens are of one mass (COUNT.md B3, code 1; referee `Mirror::no_water`). The frame of $u_motions is
;; such a molecule's own. Reads n5, MTYPE5, MOLTYPE5.
(func $u_no_water (result i32)
  (local $m i32) (local $n i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.eqz (local.get $n)) (then (return (i32.const 1))))
  (if (call $l_row_bad) (then (return (i32.const 1))))
  (if
    (f64.ne (call $m_mass (global.get $MOLTYPE5) (i32.const 1)) (call $m_mass (global.get $MOLTYPE5) (i32.const 2)))
    (then (return (i32.const 1))))
  ;; the distances of the row's first two constraints, the arms
  (if (f64.ne (f64.load offset=80 (global.get $MOLTYPE5)) (f64.load offset=96 (global.get $MOLTYPE5)))
    (then (return (i32.const 1))))
  ;; one pass: molecule m's type; it runs once at the least, n is over 0
  (loop $each
    (if (i32.load (i32.add (global.get $MTYPE5) (i32.shl (local.get $m) (i32.const 2))))
      (then (return (i32.const 1))))
    (br_if $each (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $n))))
  (i32.const 0))

;; $u_unnamed() -> i32: 1 where no start stands, or the scene has another number of molecules than it had at the start
;; (COUNT.md B5, code 5; referee `Mirror::unnamed`). Reads on, the start's n5 and n5.
(func $u_unnamed (result i32)
  (i32.or
    (i32.eqz (i32.load offset=12 (global.get $UW5)))  ;; on
    (i32.ne (i32.load offset=344 (global.get $UW5)) (i32.load offset=640 (global.get $HEAD0)))))  ;; n5, n5

;; $u_cosines: THE TABLE OF COSINES (COUNT.md B6; referee `Count::cosines`). Entry m is the cosine of pi m / 1024. It
;; starts from a whole turn's quarter, 1, 0 and -1. The cosine half way between two known ones is their sum over twice
;; the cosine of half their distance, and that is a square root of a known one. The second half mirrors the first.
;; Writes the 2,048 cosines.
;; Must not break: s falls from 256 to 1 by halves, and m ascends from s by 2 s.
(func $u_cosines
  (local $s i32) (local $m i32) (local $p i32) (local $e i32) (local $d f64)
  (f64.store offset=0x4000 (global.get $UW5) (f64.const 1.0))  ;; entry 0
  (f64.store offset=0x5000 (global.get $UW5) (f64.const 0.0))  ;; entry 512
  (f64.store offset=0x6000 (global.get $UW5) (f64.const -1.0))  ;; entry 1024
  (local.set $e (i32.add (global.get $UW5) (i32.const 8192)))
  ;; one pass: the entries s apart from the known ones, 8 s in bytes; s is 256 at the first
  (local.set $s (i32.const 2048))
  (loop $halve
    (local.set $d
      (f64.mul (f64.const 2.0)
        (f64.sqrt
          (f64.div
            (f64.add (f64.const 1.0)
              (f64.load offset=0x4000 (i32.add (global.get $UW5) (i32.shl (local.get $s) (i32.const 1)))))
            (f64.const 2.0)))))
    (local.set $p (i32.add (global.get $UW5) (local.get $s)))
    (loop $each
      (f64.store offset=0x4000 (local.get $p)
        (f64.div
          (f64.add
            (f64.load offset=0x4000 (i32.sub (local.get $p) (local.get $s)))
            (f64.load offset=0x4000 (i32.add (local.get $p) (local.get $s))))
          (local.get $d)))
      (br_if $each
        (i32.lt_u
          (local.tee $p (i32.add (local.get $p) (i32.shl (local.get $s) (i32.const 1))))
          (local.get $e))))
    (br_if $halve (i32.ge_u (local.tee $s (i32.shr_u (local.get $s) (i32.const 1))) (i32.const 8))))
  ;; one pass: entry 2048 - m from entry m, m from 1 to 1023
  (local.set $m (i32.const 8))
  (loop $mirror
    (f64.store offset=0x8000 (i32.sub (global.get $UW5) (local.get $m))
      (f64.load offset=0x4000 (i32.add (global.get $UW5) (local.get $m))))
    (br_if $mirror (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 8))) (i32.const 8192)))))

;; ---------------------------------------------------------------------------------------------
;; COUNT.md B3: the start

;; $u_start(gap, lo, hi) -> i32 (export "u_start"): BEGIN TO LISTEN. Name the molecules between two heights, clear the
;; readings and the sums, and form the unit of action and the molecule's own frame (COUNT.md B3; referee
;; `Mirror::u_start`).
;;   gap: the walk's steps from a reading to the next, 1 to 8. lo, hi: the heights of the oxygens named, both taken
;;   in, angstrom.
;; Result: the molecules named; -1 when refused, by the first code that holds: 1, 2, 4, 8, 3.
;; Reads the scene, type row 0, the record of the law laid last, DT. Writes the whole of its own first page but
;; refusals and why, and zeros the ring's rows. S5c: the step's word is the walk's own, DT (STEP.md B3; referee
;; `Mirror::c_start`).
;; Must not break: a refused call writes its refusal alone. The unit of action is unit_l times the root of
;; unit_e / (ACCEL ME): the law's hartree and bohr hold the electron's mass, and nothing here is typed for a law. Law
;; 0's record is in kJ/mol and angstrom, so it holds no such units.
(func $u_start (export "u_start") (param $gap i32) (param $lo f64) (param $hi f64) (result i32)
  (local $m i32) (local $n i32) (local $all i32) (local $z f64) (local $u i32) (local $rec i32)
  (local $mo f64) (local $mt f64) (local $two f64) (local $arm f64) (local $xh f64) (local $up f64) (local $zc f64)
  (local $zh f64) (local $ix f64) (local $iy f64) (local $iz f64)
  (if (call $u_no_water) (then (return (call $u_refuse (i32.const 1)))))
  (if (i32.gt_u (i32.sub (local.get $gap) (i32.const 1)) (i32.const 7))
    (then (return (call $u_refuse (i32.const 2)))))
  (if (i32.eqz (f64.le (local.get $lo) (local.get $hi))) (then (return (call $u_refuse (i32.const 4)))))
  (if (i32.eqz (i32.load offset=0 (global.get $LW5))) (then (return (call $u_refuse (i32.const 8)))))  ;; llaw
  (local.set $u (global.get $UW5))
  (local.set $all (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  ;; one pass: molecule m counted when its oxygen stands between the bounds
  (loop $each
    (local.set $z (f64.load offset=16 (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72)))))
    (local.set $n
      (i32.add (local.get $n)
        (i32.and (f64.ge (local.get $z) (local.get $lo)) (f64.le (local.get $z) (local.get $hi)))))
    (br_if $each (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $all))))
  (if (i32.gt_u (i32.sub (local.get $n) (i32.const 1)) (i32.const 1199))
    (then (return (call $u_refuse (i32.const 3)))))
  ;; the call stands: the first page is cleared but for its refusals
  (call $m_zero (i32.add (local.get $u) (i32.const 8)) (i32.const 65528))
  (i32.store offset=8 (local.get $u) (local.get $gap))  ;; gap
  (i32.store offset=12 (local.get $u) (i32.const 1))  ;; on
  (i32.store offset=16 (local.get $u) (local.get $n))  ;; n
  ;; one pass: molecule m written where the names stand so far
  (local.set $m (i32.const 0))
  (local.set $n (i32.const 0))
  (loop $name
    (local.set $z (f64.load offset=16 (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72)))))
    (if (i32.and (f64.ge (local.get $z) (local.get $lo)) (f64.le (local.get $z) (local.get $hi)))
      (then
        (i32.store offset=0x200 (i32.add (local.get $u) (i32.shl (local.get $n) (i32.const 2))) (local.get $m))
        (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (br_if $name (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $all))))
  (call $m_zero (i32.add (local.get $u) (i32.const 0x10000)) (i32.shl (call $u_row_bytes) (i32.const 8)))
  ;; the unit of action, kJ/mol ps, from the law's units and the electron's mass
  (local.set $rec
    (i32.add (i32.add (global.get $LBANK5) (i32.const 32))
      (i32.mul (i32.load offset=0 (global.get $LW5)) (i32.const 320))))  ;; llaw
  (f64.store offset=32 (local.get $u)  ;; action
    (f64.mul (f64.load offset=40 (local.get $rec))  ;; unit_l
      (f64.sqrt
        (f64.div (f64.load offset=32 (local.get $rec))  ;; unit_e
          (f64.mul (global.get $m_ACCEL) (global.get $u_ME))))))
  ;; the molecule in its own frame, x across the arms and z along their bisector, from its row's masses and distances
  (local.set $mo (call $m_mass (global.get $MOLTYPE5) (i32.const 0)))
  (local.set $mt (call $m_mtot (global.get $MOLTYPE5)))
  (local.set $arm (f64.load offset=80 (global.get $MOLTYPE5)))  ;; the first constraint's distance
  (local.set $two (f64.mul (f64.const 2.0) (call $m_mass (global.get $MOLTYPE5) (i32.const 1))))
  (local.set $xh (f64.mul (f64.const 0.5) (f64.load offset=112 (global.get $MOLTYPE5))))  ;; the third's
  (local.set $up
    (f64.sqrt (f64.sub (f64.mul (local.get $arm) (local.get $arm)) (f64.mul (local.get $xh) (local.get $xh)))))
  (local.set $zc (f64.div (f64.mul (local.get $two) (local.get $up)) (local.get $mt)))
  (local.set $zh (f64.sub (local.get $up) (local.get $zc)))
  (local.set $ix
    (f64.add
      (f64.mul (local.get $mo) (f64.mul (local.get $zc) (local.get $zc)))
      (f64.mul (local.get $two) (f64.mul (local.get $zh) (local.get $zh)))))
  (local.set $iz (f64.mul (local.get $two) (f64.mul (local.get $xh) (local.get $xh))))
  (local.set $iy (f64.add (local.get $ix) (local.get $iz)))
  (f64.store offset=40 (local.get $u) (f64.div (f64.const 1.0) (local.get $ix)))
  (f64.store offset=48 (local.get $u) (f64.div (f64.const 1.0) (local.get $iy)))
  (f64.store offset=56 (local.get $u) (f64.div (f64.const 1.0) (local.get $iz)))
  (f64.store offset=64 (local.get $u) (local.get $ix))
  (f64.store offset=72 (local.get $u) (local.get $iy))
  (f64.store offset=80 (local.get $u) (local.get $iz))
  (f64.store offset=88 (local.get $u) (local.get $zc))
  (f64.store offset=96 (local.get $u) (local.get $zh))
  (f64.store offset=104 (local.get $u) (local.get $xh))
  (f64.store offset=328 (local.get $u) (f64.div (f64.const 1.0) (local.get $mt)))
  (f64.store offset=336 (local.get $u) (f64.mul (f64.convert_i32_s (local.get $gap)) (global.get $m_DT)))
  (f64.store offset=352 (local.get $u) (global.get $m_DT))  ;; S5c: the walk's own step (STEP.md B3)
  (i64.store offset=112 (local.get $u) (i64.load offset=672 (global.get $HEAD0)))  ;; steps5
  (i32.store offset=344 (local.get $u) (local.get $all))  ;; the start's n5
  (call $u_cosines)
  (local.get $n))

;; ---------------------------------------------------------------------------------------------
;; COUNT.md B4: a take

;; $u_motions(row): THE READING. The six numbers of every molecule named, two molecules at a time in two lanes, into a
;; row of the ring (COUNT.md B4; referee `Mirror::motion`): the velocity V of its centre, and its turning about its
;; own three axes.
;;   row: the row's address. Reads n, the names, one over the mass and over the moments, R5, V5, type row 0's masses.
;; Writes the row.
;; Must not break: the arms a and b start at the oxygen in the place of the centre, for the momenta about V sum to
;; nothing. An odd last molecule stands in both lanes, and its second lane is stored as 0.0.
(func $u_motions (param $row i32)
  (local $q i32) (local $n i32) (local $w i32) (local $ra i32) (local $rb i32) (local $va i32) (local $vb i32)
  (local $keep v128) (local $mo v128) (local $mh v128) (local $im v128) (local $jx v128) (local $jy v128)
  (local $jz v128) (local $ox v128) (local $oy v128) (local $oz v128) (local $ax v128) (local $ay v128)
  (local $az v128) (local $bx v128) (local $by v128) (local $bz v128) (local $xx v128) (local $xy v128)
  (local $xz v128) (local $zx v128) (local $zy v128) (local $zz v128) (local $s v128) (local $px v128)
  (local $py v128) (local $pz v128) (local $qx v128) (local $qy v128) (local $qz v128) (local $vx v128)
  (local $vy v128) (local $vz v128) (local $lx v128) (local $ly v128) (local $lz v128)
  (local.set $n (i32.load offset=16 (global.get $UW5)))  ;; n
  (local.set $mo (f64x2.splat (call $m_mass (global.get $MOLTYPE5) (i32.const 0))))
  (local.set $mh (f64x2.splat (call $m_mass (global.get $MOLTYPE5) (i32.const 1))))
  (local.set $im (v128.load64_splat offset=328 (global.get $UW5)))
  (local.set $jx (v128.load64_splat offset=40 (global.get $UW5)))
  (local.set $jy (v128.load64_splat offset=48 (global.get $UW5)))
  (local.set $jz (v128.load64_splat offset=56 (global.get $UW5)))
  (local.set $keep (v128.const i64x2 -1 -1))
  ;; one pass: names q and q + 1; it runs once at the least, a start names one
  (loop $two
    (local.set $w (i32.add (global.get $UW5) (i32.shl (local.get $q) (i32.const 2))))
    (local.set $ra (i32.mul (i32.load offset=0x200 (local.get $w)) (i32.const 72)))
    (local.set $rb (local.get $ra))
    (if (i32.lt_u (i32.add (local.get $q) (i32.const 1)) (local.get $n))
      (then (local.set $rb (i32.mul (i32.load offset=0x204 (local.get $w)) (i32.const 72))))
      (else (local.set $keep (v128.const i64x2 -1 0))))
    (local.set $va (i32.add (global.get $V5) (local.get $ra)))
    (local.set $vb (i32.add (global.get $V5) (local.get $rb)))
    (local.set $ra (i32.add (global.get $R5) (local.get $ra)))
    (local.set $rb (i32.add (global.get $R5) (local.get $rb)))
    ;; the two arms from the oxygen: a to the first hydrogen, b to the second
    (local.set $ox (v128.load64_lane offset=0 1 (local.get $rb) (v128.load64_zero offset=0 (local.get $ra))))
    (local.set $oy (v128.load64_lane offset=8 1 (local.get $rb) (v128.load64_zero offset=8 (local.get $ra))))
    (local.set $oz (v128.load64_lane offset=16 1 (local.get $rb) (v128.load64_zero offset=16 (local.get $ra))))
    (local.set $ax
      (f64x2.sub (v128.load64_lane offset=24 1 (local.get $rb) (v128.load64_zero offset=24 (local.get $ra)))
        (local.get $ox)))
    (local.set $ay
      (f64x2.sub (v128.load64_lane offset=32 1 (local.get $rb) (v128.load64_zero offset=32 (local.get $ra)))
        (local.get $oy)))
    (local.set $az
      (f64x2.sub (v128.load64_lane offset=40 1 (local.get $rb) (v128.load64_zero offset=40 (local.get $ra)))
        (local.get $oz)))
    (local.set $bx
      (f64x2.sub (v128.load64_lane offset=48 1 (local.get $rb) (v128.load64_zero offset=48 (local.get $ra)))
        (local.get $ox)))
    (local.set $by
      (f64x2.sub (v128.load64_lane offset=56 1 (local.get $rb) (v128.load64_zero offset=56 (local.get $ra)))
        (local.get $oy)))
    (local.set $bz
      (f64x2.sub (v128.load64_lane offset=64 1 (local.get $rb) (v128.load64_zero offset=64 (local.get $ra)))
        (local.get $oz)))
    ;; the axis x, across the arms, and the axis z, along their bisector
    (local.set $xx (f64x2.sub (local.get $ax) (local.get $bx)))
    (local.set $xy (f64x2.sub (local.get $ay) (local.get $by)))
    (local.set $xz (f64x2.sub (local.get $az) (local.get $bz)))
    (local.set $s
      (f64x2.div (v128.const f64x2 1.0 1.0)
        (f64x2.sqrt
          (f64x2.add
            (f64x2.add
              (f64x2.mul (local.get $xx) (local.get $xx))
              (f64x2.mul (local.get $xy) (local.get $xy)))
            (f64x2.mul (local.get $xz) (local.get $xz))))))
    (local.set $xx (f64x2.mul (local.get $xx) (local.get $s)))
    (local.set $xy (f64x2.mul (local.get $xy) (local.get $s)))
    (local.set $xz (f64x2.mul (local.get $xz) (local.get $s)))
    (local.set $zx (f64x2.add (local.get $ax) (local.get $bx)))
    (local.set $zy (f64x2.add (local.get $ay) (local.get $by)))
    (local.set $zz (f64x2.add (local.get $az) (local.get $bz)))
    (local.set $s
      (f64x2.div (v128.const f64x2 1.0 1.0)
        (f64x2.sqrt
          (f64x2.add
            (f64x2.add
              (f64x2.mul (local.get $zx) (local.get $zx))
              (f64x2.mul (local.get $zy) (local.get $zy)))
            (f64x2.mul (local.get $zz) (local.get $zz))))))
    (local.set $zx (f64x2.mul (local.get $zx) (local.get $s)))
    (local.set $zy (f64x2.mul (local.get $zy) (local.get $s)))
    (local.set $zz (f64x2.mul (local.get $zz) (local.get $s)))
    ;; the centre's velocity V, and the hydrogens' velocities p and q less it
    (local.set $px (v128.load64_lane offset=24 1 (local.get $vb) (v128.load64_zero offset=24 (local.get $va))))
    (local.set $qx (v128.load64_lane offset=48 1 (local.get $vb) (v128.load64_zero offset=48 (local.get $va))))
    (local.set $vx
      (f64x2.mul
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $mo)
              (v128.load64_lane offset=0 1 (local.get $vb) (v128.load64_zero offset=0 (local.get $va))))
            (f64x2.mul (local.get $mh) (local.get $px)))
          (f64x2.mul (local.get $mh) (local.get $qx)))
        (local.get $im)))
    (local.set $px (f64x2.sub (local.get $px) (local.get $vx)))
    (local.set $qx (f64x2.sub (local.get $qx) (local.get $vx)))
    (local.set $py (v128.load64_lane offset=32 1 (local.get $vb) (v128.load64_zero offset=32 (local.get $va))))
    (local.set $qy (v128.load64_lane offset=56 1 (local.get $vb) (v128.load64_zero offset=56 (local.get $va))))
    (local.set $vy
      (f64x2.mul
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $mo)
              (v128.load64_lane offset=8 1 (local.get $vb) (v128.load64_zero offset=8 (local.get $va))))
            (f64x2.mul (local.get $mh) (local.get $py)))
          (f64x2.mul (local.get $mh) (local.get $qy)))
        (local.get $im)))
    (local.set $py (f64x2.sub (local.get $py) (local.get $vy)))
    (local.set $qy (f64x2.sub (local.get $qy) (local.get $vy)))
    (local.set $pz (v128.load64_lane offset=40 1 (local.get $vb) (v128.load64_zero offset=40 (local.get $va))))
    (local.set $qz (v128.load64_lane offset=64 1 (local.get $vb) (v128.load64_zero offset=64 (local.get $va))))
    (local.set $vz
      (f64x2.mul
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $mo)
              (v128.load64_lane offset=16 1 (local.get $vb) (v128.load64_zero offset=16 (local.get $va))))
            (f64x2.mul (local.get $mh) (local.get $pz)))
          (f64x2.mul (local.get $mh) (local.get $qz)))
        (local.get $im)))
    (local.set $pz (f64x2.sub (local.get $pz) (local.get $vz)))
    (local.set $qz (f64x2.sub (local.get $qz) (local.get $vz)))
    ;; the turning's momentum, mh (a x p + b x q)
    (local.set $lx
      (f64x2.mul (local.get $mh)
        (f64x2.add
          (f64x2.sub
            (f64x2.mul (local.get $ay) (local.get $pz))
            (f64x2.mul (local.get $az) (local.get $py)))
          (f64x2.sub
            (f64x2.mul (local.get $by) (local.get $qz))
            (f64x2.mul (local.get $bz) (local.get $qy))))))
    (local.set $ly
      (f64x2.mul (local.get $mh)
        (f64x2.add
          (f64x2.sub
            (f64x2.mul (local.get $az) (local.get $px))
            (f64x2.mul (local.get $ax) (local.get $pz)))
          (f64x2.sub
            (f64x2.mul (local.get $bz) (local.get $qx))
            (f64x2.mul (local.get $bx) (local.get $qz))))))
    (local.set $lz
      (f64x2.mul (local.get $mh)
        (f64x2.add
          (f64x2.sub
            (f64x2.mul (local.get $ax) (local.get $py))
            (f64x2.mul (local.get $ay) (local.get $px)))
          (f64x2.sub
            (f64x2.mul (local.get $bx) (local.get $qy))
            (f64x2.mul (local.get $by) (local.get $qx))))))
    ;; the row: travel, then the momentum along each axis over its moment, the axis y being z x x
    (v128.store offset=0 (local.get $row) (v128.and (local.get $vx) (local.get $keep)))
    (v128.store offset=16 (local.get $row) (v128.and (local.get $vy) (local.get $keep)))
    (v128.store offset=32 (local.get $row) (v128.and (local.get $vz) (local.get $keep)))
    (v128.store offset=48 (local.get $row)
      (v128.and
        (f64x2.mul
          (f64x2.add
            (f64x2.add
              (f64x2.mul (local.get $lx) (local.get $xx))
              (f64x2.mul (local.get $ly) (local.get $xy)))
            (f64x2.mul (local.get $lz) (local.get $xz)))
          (local.get $jx))
        (local.get $keep)))
    (local.set $ax
      (f64x2.sub
        (f64x2.mul (local.get $zy) (local.get $xz))
        (f64x2.mul (local.get $zz) (local.get $xy))))
    (local.set $ay
      (f64x2.sub
        (f64x2.mul (local.get $zz) (local.get $xx))
        (f64x2.mul (local.get $zx) (local.get $xz))))
    (local.set $az
      (f64x2.sub
        (f64x2.mul (local.get $zx) (local.get $xy))
        (f64x2.mul (local.get $zy) (local.get $xx))))
    (v128.store offset=64 (local.get $row)
      (v128.and
        (f64x2.mul
          (f64x2.add
            (f64x2.add
              (f64x2.mul (local.get $lx) (local.get $ax))
              (f64x2.mul (local.get $ly) (local.get $ay)))
            (f64x2.mul (local.get $lz) (local.get $az)))
          (local.get $jy))
        (local.get $keep)))
    (v128.store offset=80 (local.get $row)
      (v128.and
        (f64x2.mul
          (f64x2.add
            (f64x2.add
              (f64x2.mul (local.get $lx) (local.get $zx))
              (f64x2.mul (local.get $ly) (local.get $zy)))
            (f64x2.mul (local.get $lz) (local.get $zz)))
          (local.get $jz))
        (local.get $keep)))
    (local.set $row (i32.add (local.get $row) (i32.const 96)))
    (br_if $two (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 2))) (local.get $n)))))

;; $u_sums(sum, x, y, z, a, b, c): a product's six pairs of sums into the row of the sums: the two lanes of each
;; added, travel as (x + y) + z, and the row's count gains one (COUNT.md B4; referee `Count::put_sums`).
;;   sum: the row's address. x, y, z: travel's sums; a, b, c: the turnings'. Reads and writes the row.
(func $u_sums (param $sum i32) (param $x v128) (param $y v128) (param $z v128) (param $a v128) (param $b v128)
  (param $c v128)
  (f64.store offset=0 (local.get $sum)
    (f64.add (f64.load offset=0 (local.get $sum))
      (f64.add
        (f64.add
          (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x)))
          (f64.add (f64x2.extract_lane 0 (local.get $y)) (f64x2.extract_lane 1 (local.get $y))))
        (f64.add (f64x2.extract_lane 0 (local.get $z)) (f64x2.extract_lane 1 (local.get $z))))))
  (f64.store offset=8 (local.get $sum)
    (f64.add (f64.load offset=8 (local.get $sum))
      (f64.add (f64x2.extract_lane 0 (local.get $a)) (f64x2.extract_lane 1 (local.get $a)))))
  (f64.store offset=16 (local.get $sum)
    (f64.add (f64.load offset=16 (local.get $sum))
      (f64.add (f64x2.extract_lane 0 (local.get $b)) (f64x2.extract_lane 1 (local.get $b)))))
  (f64.store offset=24 (local.get $sum)
    (f64.add (f64.load offset=24 (local.get $sum))
      (f64.add (f64x2.extract_lane 0 (local.get $c)) (f64x2.extract_lane 1 (local.get $c)))))
  (i64.store offset=32 (local.get $sum) (i64.add (i64.load offset=32 (local.get $sum)) (i64.const 1))))

;; $u_products(taken): THE AGREEMENT. Two rows, the newest and the one two readings before it, times each row the ring
;; holds, summed over the molecules into the sums of their readings apart (COUNT.md B4; referee `Count::products`).
;; This is the count's whole cost in the step: a row is 57,600 bytes at 1,200 molecules, and all 256 are read. So it
;; is done at every fourth reading, for two of the four: a reading 5 fs from another holds nearly the same heat, and
;; two rows in one pass read the ring once (COUNT.md FN1).
;;   taken: the readings before this one, 2 or more; the newest row is taken mod 256. Reads n and the ring. Writes the
;;   sums.
;; Must not break: k ascends from 0 to the lesser of taken and 255. At each k the newest row's product goes to the
;; sums k apart, and then, from k = 2 on, the other row's to the sums k - 2 apart. A product runs over the molecules
;; ascending in six pairs of sums from +0.0.
(func $u_products (param $taken i64)
  (local $x i32) (local $x2 i32) (local $y i32) (local $end i32) (local $k i32)
  (local $last i32) (local $sum i32) (local $v v128) (local $s0 v128) (local $s1 v128) (local $s2 v128)
  (local $s3 v128) (local $s4 v128) (local $s5 v128) (local $t0 v128) (local $t1 v128) (local $t2 v128)
  (local $t3 v128) (local $t4 v128) (local $t5 v128)
  (local.set $last (i32.const 255))
  (if (i64.lt_u (local.get $taken) (i64.const 255)) (then (local.set $last (i32.wrap_i64 (local.get $taken)))))
  (local.set $sum (i32.add (global.get $UW5) (i32.const 0x1800)))
  ;; one pass: the row k before the newest at y, the two rows at x and x2
  (loop $lag
    (local.set $x (call $u_row_at (i32.wrap_i64 (local.get $taken))))
    (local.set $x2 (call $u_row_at (i32.sub (i32.wrap_i64 (local.get $taken)) (i32.const 2))))
    (local.set $y (call $u_row_at (i32.sub (i32.wrap_i64 (local.get $taken)) (local.get $k))))
    (local.set $end (i32.add (local.get $y) (call $u_row_bytes)))
    (local.set $s0 (v128.const f64x2 0.0 0.0))
    (local.set $s1 (v128.const f64x2 0.0 0.0))
    (local.set $s2 (v128.const f64x2 0.0 0.0))
    (local.set $s3 (v128.const f64x2 0.0 0.0))
    (local.set $s4 (v128.const f64x2 0.0 0.0))
    (local.set $s5 (v128.const f64x2 0.0 0.0))
    (local.set $t0 (v128.const f64x2 0.0 0.0))
    (local.set $t1 (v128.const f64x2 0.0 0.0))
    (local.set $t2 (v128.const f64x2 0.0 0.0))
    (local.set $t3 (v128.const f64x2 0.0 0.0))
    (local.set $t4 (v128.const f64x2 0.0 0.0))
    (local.set $t5 (v128.const f64x2 0.0 0.0))
    ;; one pass: two molecules, 96 bytes of each row
    (loop $two
      (local.set $v (v128.load offset=0 (local.get $y)))
      (local.set $s0
        (f64x2.add (local.get $s0) (f64x2.mul (v128.load offset=0 (local.get $x)) (local.get $v))))
      (local.set $t0
        (f64x2.add (local.get $t0) (f64x2.mul (v128.load offset=0 (local.get $x2)) (local.get $v))))
      (local.set $v (v128.load offset=16 (local.get $y)))
      (local.set $s1
        (f64x2.add (local.get $s1) (f64x2.mul (v128.load offset=16 (local.get $x)) (local.get $v))))
      (local.set $t1
        (f64x2.add (local.get $t1) (f64x2.mul (v128.load offset=16 (local.get $x2)) (local.get $v))))
      (local.set $v (v128.load offset=32 (local.get $y)))
      (local.set $s2
        (f64x2.add (local.get $s2) (f64x2.mul (v128.load offset=32 (local.get $x)) (local.get $v))))
      (local.set $t2
        (f64x2.add (local.get $t2) (f64x2.mul (v128.load offset=32 (local.get $x2)) (local.get $v))))
      (local.set $v (v128.load offset=48 (local.get $y)))
      (local.set $s3
        (f64x2.add (local.get $s3) (f64x2.mul (v128.load offset=48 (local.get $x)) (local.get $v))))
      (local.set $t3
        (f64x2.add (local.get $t3) (f64x2.mul (v128.load offset=48 (local.get $x2)) (local.get $v))))
      (local.set $v (v128.load offset=64 (local.get $y)))
      (local.set $s4
        (f64x2.add (local.get $s4) (f64x2.mul (v128.load offset=64 (local.get $x)) (local.get $v))))
      (local.set $t4
        (f64x2.add (local.get $t4) (f64x2.mul (v128.load offset=64 (local.get $x2)) (local.get $v))))
      (local.set $v (v128.load offset=80 (local.get $y)))
      (local.set $s5
        (f64x2.add (local.get $s5) (f64x2.mul (v128.load offset=80 (local.get $x)) (local.get $v))))
      (local.set $t5
        (f64x2.add (local.get $t5) (f64x2.mul (v128.load offset=80 (local.get $x2)) (local.get $v))))
      (local.set $x (i32.add (local.get $x) (i32.const 96)))
      (local.set $x2 (i32.add (local.get $x2) (i32.const 96)))
      (br_if $two (i32.lt_u (local.tee $y (i32.add (local.get $y) (i32.const 96))) (local.get $end))))
    (call $u_sums (local.get $sum) (local.get $s0) (local.get $s1) (local.get $s2) (local.get $s3) (local.get $s4)
      (local.get $s5))
    ;; two rows of the sums back, 80 bytes
    (if (i32.ge_u (local.get $k) (i32.const 2))
      (then
        (call $u_sums (i32.sub (local.get $sum) (i32.const 80)) (local.get $t0) (local.get $t1) (local.get $t2)
          (local.get $t3) (local.get $t4) (local.get $t5))))
    (local.set $sum (i32.add (local.get $sum) (i32.const 40)))
    (br_if $lag (i32.le_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $last)))))

;; $u_hear: one take (COUNT.md B4; referee `Mirror::take`): the reading into row taken mod 256, at every fourth the
;; products of two rows, and taken gains one. Writes the row, the sums and taken.
(func $u_hear
  (local $taken i64)
  (local.set $taken (i64.load offset=24 (global.get $UW5)))  ;; taken
  (call $u_motions (call $u_row_at (i32.wrap_i64 (local.get $taken))))
  (if (i64.eq (i64.and (local.get $taken) (i64.const 3)) (i64.const 2)) (then (call $u_products (local.get $taken))))
  (i64.store offset=24 (global.get $UW5) (i64.add (local.get $taken) (i64.const 1))))  ;; taken

;; $u_take() -> i32 (export "u_take"): one take of the walk as it stands, for a host that moves it itself (COUNT.md
;; B4; referee `Mirror::u_take`).
;; Result: 0; -1 when refused by code 5. Reads and writes what $u_hear does.
(func $u_take (export "u_take") (result i32)
  (if (call $u_unnamed) (then (return (call $u_refuse (i32.const 5)))))
  (call $u_hear)
  (i32.const 0))

;; $u_steps(n) -> i32 (export "u_steps"): WALK AND LISTEN. n steps of the bench, k_steps(1) each, with a take after
;; every gap-th step since the start (COUNT.md B5; referee `Mirror::u_steps`).
;;   n: the steps; none at n <= 0.
;; Result: 0; -1 when refused by code 5: before a start, or where the walk has moved by another call since the last
;; step heard, for its readings are then no longer evenly apart; and -1 where $k_steps refuses, by the bench's own
;; code.
;; Reads since, gap. Writes since, the last step heard, and what $u_hear and $k_steps write.
;; Must not break: the walk's words are $k_steps' alone.
(func $u_steps (export "u_steps") (param $n i32) (result i32)
  (local $since i32)
  (if (call $u_unnamed) (then (return (call $u_refuse (i32.const 5)))))
  (if (i64.ne (i64.load offset=112 (global.get $UW5)) (i64.load offset=672 (global.get $HEAD0)))  ;; steps5
    (then (return (call $u_refuse (i32.const 5)))))
  (block $done
    (loop $again
      (br_if $done (i32.le_s (local.get $n) (i32.const 0)))
      (if (call $k_steps (i32.const 1)) (then (return (i32.const -1))))
      (i64.store offset=112 (global.get $UW5) (i64.load offset=672 (global.get $HEAD0)))  ;; steps5
      (local.set $since (i32.add (i32.load offset=20 (global.get $UW5)) (i32.const 1)))  ;; since
      (if (i32.eq (local.get $since) (i32.load offset=8 (global.get $UW5)))  ;; gap
        (then
          (i32.store offset=20 (global.get $UW5) (i32.const 0))  ;; since
          (call $u_hear))
        (else (i32.store offset=20 (global.get $UW5) (local.get $since))))  ;; since
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $again)))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; COUNT.md B7: the count

;; $u_shares: THE HEAT AT EACH FREQUENCY. The share of a motion's heat at pi j / (1024 readings), from its agreement
;; with itself under a window that falls to nothing 256 readings apart (COUNT.md B7; referee `Count::shares`). Two
;; motions stand in a v128: travel and turning about x, then turning about y and z.
;; Reads the sums and the cosines. Writes the shares: travel's sum to 3 and a turning's to 1.
;; Must not break: every share starts at half the mean product of a reading with itself, and k ascends. The share at
;; frequency 0 is halved. The sums over the frequencies ascend from 0.0.
(func $u_shares
  (local $k i32) (local $sum i32) (local $p i32) (local $end i32) (local $at i32) (local $by i32) (local $w v128)
  (local $a v128) (local $b v128) (local $x v128) (local $ta v128) (local $tb v128)
  (local.set $sum (i32.add (global.get $UW5) (i32.const 0x1800)))
  (local.set $end (i32.add (global.get $UW5) (i32.const 32768)))
  ;; row 0 of the sums, halved, over its count
  (local.set $w (f64x2.splat (f64.convert_i64_s (i64.load offset=32 (local.get $sum)))))
  (local.set $a
    (f64x2.div (f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0 (local.get $sum))) (local.get $w)))
  (local.set $b
    (f64x2.div (f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=16 (local.get $sum))) (local.get $w)))
  (local.set $p (global.get $UW5))
  (loop $fill
    (v128.store offset=0x8000 (local.get $p) (local.get $a))
    (v128.store offset=0x8010 (local.get $p) (local.get $b))
    (br_if $fill (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))
  ;; one pass: k readings apart, weighed by the window (1 + cos(pi k / 256)) / 2 over the row's count
  (local.set $k (i32.const 1))
  (loop $lag
    (local.set $sum (i32.add (local.get $sum) (i32.const 40)))
    (local.set $w
      (f64x2.splat
        (f64.div
          (f64.div
            (f64.add (f64.const 1.0)
              (f64.load offset=0x4000 (i32.add (global.get $UW5) (i32.shl (local.get $k) (i32.const 5)))))
            (f64.const 2.0))
          (f64.convert_i64_s (i64.load offset=32 (local.get $sum))))))
    (local.set $a (f64x2.mul (local.get $w) (v128.load offset=0 (local.get $sum))))
    (local.set $b (f64x2.mul (local.get $w) (v128.load offset=16 (local.get $sum))))
    ;; one pass: frequency j at p, its cosine at j k mod 2048
    (local.set $by (i32.shl (local.get $k) (i32.const 3)))
    (local.set $at (i32.const 0))
    (local.set $p (global.get $UW5))
    (loop $tone
      (local.set $x (v128.load64_splat offset=0x4000 (i32.add (global.get $UW5) (local.get $at))))
      (v128.store offset=0x8000 (local.get $p)
        (f64x2.add (v128.load offset=0x8000 (local.get $p)) (f64x2.mul (local.get $a) (local.get $x))))
      (v128.store offset=0x8010 (local.get $p)
        (f64x2.add (v128.load offset=0x8010 (local.get $p)) (f64x2.mul (local.get $b) (local.get $x))))
      (local.set $at (i32.and (i32.add (local.get $at) (local.get $by)) (i32.const 16383)))
      (br_if $tone (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))
    (br_if $lag (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 256))))
  ;; the share at frequency 0, half a line, then the sums and what each share is over
  (local.set $p (global.get $UW5))
  (v128.store offset=0x8000 (local.get $p)
    (f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0x8000 (local.get $p))))
  (v128.store offset=0x8010 (local.get $p)
    (f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0x8010 (local.get $p))))
  (loop $total
    (local.set $ta (f64x2.add (local.get $ta) (v128.load offset=0x8000 (local.get $p))))
    (local.set $tb (f64x2.add (local.get $tb) (v128.load offset=0x8010 (local.get $p))))
    (br_if $total (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))
  (local.set $ta (f64x2.div (v128.const f64x2 3.0 1.0) (local.get $ta)))
  (local.set $tb (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $tb)))
  (local.set $p (global.get $UW5))
  (loop $part
    (v128.store offset=0x8000 (local.get $p) (f64x2.mul (v128.load offset=0x8000 (local.get $p)) (local.get $ta)))
    (v128.store offset=0x8010 (local.get $p) (f64x2.mul (v128.load offset=0x8010 (local.get $p)) (local.get $tb)))
    (br_if $part (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end)))))

;; $u_put(o, a, b, whole): a kind's results: travel and the turning about x from a, about y and z from b, and the
;; whole (referee `Count::weigh`). A motion's five results are 40 bytes on from the motion's before it.
;;   o: the address of travel's word of the kind.
(func $u_put (param $o i32) (param $a v128) (param $b v128) (param $whole f64)
  (f64.store offset=0 (local.get $o) (f64x2.extract_lane 0 (local.get $a)))
  (f64.store offset=40 (local.get $o) (f64x2.extract_lane 1 (local.get $a)))
  (f64.store offset=80 (local.get $o) (f64x2.extract_lane 0 (local.get $b)))
  (f64.store offset=120 (local.get $o) (f64x2.extract_lane 1 (local.get $b)))
  (f64.store offset=160 (local.get $o) (local.get $whole)))

;; $u_all(a, b) -> f64: the sum of the four motions, ((travel + x) + y) + z.
(func $u_all (param $a v128) (param $b v128) (result f64)
  (f64.add
    (f64.add
      (f64.add (f64x2.extract_lane 0 (local.get $a)) (f64x2.extract_lane 1 (local.get $a)))
      (f64x2.extract_lane 0 (local.get $b)))
    (f64x2.extract_lane 1 (local.get $b))))

;; $u_turn(y2, odd) -> f64: sin y / y where odd is 1.0 and cos y where it is 0.0, from y squared (STEP.md B5; referee
;; `count5c::turn`): x = 1, and for k from 12 down to 1, x = 1 - y2 x / ((2k - 1 + odd) (2k + odd)).
;;   y2: the square of an angle of a quarter turn at the most. Reads and writes no memory.
(func $u_turn (param $y2 f64) (param $odd f64) (result f64)
  (local $k i32) (local $a f64) (local $x f64)
  (local.set $x (f64.const 1.0))
  (local.set $k (i32.const 12))
  ;; one pass: term k
  (loop $term
    (local.set $a (f64.convert_i32_s (i32.shl (local.get $k) (i32.const 1))))
    (local.set $x
      (f64.sub (f64.const 1.0)
        (f64.div (f64.mul (local.get $y2) (local.get $x))
          (f64.mul
            (f64.add (f64.sub (local.get $a) (f64.const 1.0)) (local.get $odd))
            (f64.add (local.get $a) (local.get $odd))))))
    (br_if $term (local.tee $k (i32.sub (local.get $k) (i32.const 1)))))
  (local.get $x))

;; $u_weigh(T): THE COUNT. Each share of the heat weighed by the count over the classical heat at its spring's own
;; frequency (COUNT.md B7 and STEP.md B5; referee `Count::weigh` and `Mirror::weigh_step`). With h = action w / 2kT
;; and e = exp(-2h): the free energy ln(sinh h / h), written h + ln((1 - e) / 2h); the energy h coth h less the
;; classical 1; the heat (h / sinh h)^2 less 1; the free energy's first order h^2 / 6; and the width squared, the
;; energy's part over w^2, times kT over the mass.
;;   THE STEP. A walk of step t swings a spring of frequency w at the heard omega, w = (2/t) sin(omega t / 2), and
;;   holds the half steps' speeds hotter by tan(y) / y, y = omega t / 2. With s = sin y / y and c = cos y: w =
;;   omega s, and the share is weighed by g = c / s. Each motion's sums are then multiplied by its heat, 3 or 1 over
;;   the sum of its weighed shares, so that travel weighs 3 again and a turning 1. `pushed` sums the heard share
;;   times h^2 / 6, times the heat: the first order that the mean squared pushes of this walk show.
;;   T: kelvin, 1 to 10,000. Reads the shares, action, the moments, the time between readings, the step, EXP4.
;;   Writes the results, the count's temperature, the heats and the pushes' first order.
;; Must not break: j ascends from 0. At j = 0 the first four are 0 and the fifth is its own bound, and the weight is
;; 1. The whole's first two lose the turning's own part, which a free turning holds at first order over the exact
;; count (COUNT.md choice 3). With the step's word at zero every operation is S5n's, and the ten words from @360 are
;; written as zero.
(func $u_weigh (param $t f64)
  (local $j i32) (local $p i32) (local $kt f64) (local $half f64) (local $om f64) (local $h f64) (local $h2 f64)
  (local $e f64) (local $d f64) (local $held f64) (local $act f64) (local $ix f64) (local $iy f64) (local $iz f64)
  (local $part f64) (local $sa v128) (local $sb v128) (local $x v128) (local $a0 v128) (local $b0 v128)
  (local $a1 v128) (local $b1 v128) (local $a2 v128) (local $b2 v128) (local $a3 v128) (local $b3 v128)
  (local $a4 v128) (local $b4 v128)
  (local $step f64) (local $ht f64) (local $y2 f64) (local $sinc f64) (local $w f64) (local $g v128)
  (local $ua v128) (local $ub v128) (local $na v128) (local $nb v128) (local $pa v128) (local $pb v128)
  (local $ha v128) (local $hb v128)
  (local.set $act (f64.load offset=32 (global.get $UW5)))  ;; action
  (local.set $kt (f64.mul (global.get $m_KB) (local.get $t)))
  (local.set $half (f64.div (local.get $act) (f64.mul (f64.const 2.0) (local.get $kt))))
  (local.set $step (f64.load offset=352 (global.get $UW5)))  ;; the step
  (local.set $ht (f64.mul (f64.const 0.5) (local.get $step)))
  ;; j = 0: a drift has no count, and its width is the bound of the others' as omega falls
  (local.set $p (global.get $UW5))
  (local.set $x (f64x2.splat (f64.div (f64.mul (local.get $half) (local.get $half)) (f64.const 3.0))))
  (local.set $a4 (f64x2.add (local.get $a4) (f64x2.mul (v128.load offset=0x8000 (local.get $p)) (local.get $x))))
  (local.set $b4 (f64x2.add (local.get $b4) (f64x2.mul (v128.load offset=0x8010 (local.get $p)) (local.get $x))))
  (local.set $na (f64x2.add (local.get $na) (v128.load offset=0x8000 (local.get $p))))
  (local.set $nb (f64x2.add (local.get $nb) (v128.load offset=0x8010 (local.get $p))))
  (local.set $j (i32.const 1))
  ;; one pass: frequency j
  (loop $tone
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (local.set $sa (v128.load offset=0x8000 (local.get $p)))
    (local.set $sb (v128.load offset=0x8010 (local.get $p)))
    (local.set $om
      (f64.div (f64.mul (global.get $u_PI) (f64.convert_i32_s (local.get $j)))
        (f64.mul (f64.const 1024.0) (f64.load offset=336 (global.get $UW5)))))
    (local.set $w (local.get $om))
    ;; the step: the spring's own frequency, and the share cooled
    (if (f64.ne (local.get $step) (f64.const 0.0))
      (then
        (local.set $ua (local.get $sa))
        (local.set $ub (local.get $sb))
        (local.set $y2 (f64.mul (local.tee $h (f64.mul (local.get $ht) (local.get $om))) (local.get $h)))
        (local.set $sinc (call $u_turn (local.get $y2) (f64.const 1.0)))
        (local.set $w (f64.mul (local.get $om) (local.get $sinc)))
        (local.set $g (f64x2.splat (f64.div (call $u_turn (local.get $y2) (f64.const 0.0)) (local.get $sinc))))
        (local.set $sa (f64x2.mul (local.get $sa) (local.get $g)))
        (local.set $sb (f64x2.mul (local.get $sb) (local.get $g)))))
    (local.set $h (f64.mul (local.get $half) (local.get $w)))
    (local.set $h2 (f64.mul (f64.const 2.0) (local.get $h)))
    (local.set $e (call $l_exp (f64.neg (local.get $h2))))
    (local.set $d (f64.sub (f64.const 1.0) (local.get $e)))
    (local.set $held
      (f64.sub
        (f64.div (f64.mul (local.get $h) (f64.add (f64.const 1.0) (local.get $e))) (local.get $d))
        (f64.const 1.0)))
    ;; the free energy
    (local.set $x (f64x2.splat (f64.add (local.get $h) (call $xf_ln (f64.div (local.get $d) (local.get $h2))))))
    (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $sa) (local.get $x))))
    (local.set $b0 (f64x2.add (local.get $b0) (f64x2.mul (local.get $sb) (local.get $x))))
    ;; the energy
    (local.set $x (f64x2.splat (local.get $held)))
    (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $sa) (local.get $x))))
    (local.set $b1 (f64x2.add (local.get $b1) (f64x2.mul (local.get $sb) (local.get $x))))
    ;; the heat
    (local.set $x
      (f64x2.splat
        (f64.sub
          (f64.div
            (f64.mul (f64.mul (local.get $h2) (local.get $h2)) (local.get $e))
            (f64.mul (local.get $d) (local.get $d)))
          (f64.const 1.0))))
    (local.set $a2 (f64x2.add (local.get $a2) (f64x2.mul (local.get $sa) (local.get $x))))
    (local.set $b2 (f64x2.add (local.get $b2) (f64x2.mul (local.get $sb) (local.get $x))))
    ;; the free energy's first order
    (local.set $x (f64x2.splat (f64.div (f64.mul (local.get $h) (local.get $h)) (f64.const 6.0))))
    (local.set $a3 (f64x2.add (local.get $a3) (f64x2.mul (local.get $sa) (local.get $x))))
    (local.set $b3 (f64x2.add (local.get $b3) (f64x2.mul (local.get $sb) (local.get $x))))
    ;; the step: the sum of the weighed shares, and the first order under the shares as heard
    (if (f64.ne (local.get $step) (f64.const 0.0))
      (then
        (local.set $na (f64x2.add (local.get $na) (local.get $sa)))
        (local.set $nb (f64x2.add (local.get $nb) (local.get $sb)))
        (local.set $pa (f64x2.add (local.get $pa) (f64x2.mul (local.get $ua) (local.get $x))))
        (local.set $pb (f64x2.add (local.get $pb) (f64x2.mul (local.get $ub) (local.get $x))))))
    ;; the width squared
    (local.set $x (f64x2.splat (f64.div (local.get $held) (f64.mul (local.get $w) (local.get $w)))))
    (local.set $a4 (f64x2.add (local.get $a4) (f64x2.mul (local.get $sa) (local.get $x))))
    (local.set $b4 (f64x2.add (local.get $b4) (f64x2.mul (local.get $sb) (local.get $x))))
    (br_if $tone (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 1024))))
  ;; the step: each motion made whole again, travel 3 and a turning 1
  (if (f64.ne (local.get $step) (f64.const 0.0))
    (then
      (local.set $ha (f64x2.div (v128.const f64x2 3.0 1.0) (local.get $na)))
      (local.set $hb (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $nb)))
      (local.set $a0 (f64x2.mul (local.get $a0) (local.get $ha)))
      (local.set $b0 (f64x2.mul (local.get $b0) (local.get $hb)))
      (local.set $a1 (f64x2.mul (local.get $a1) (local.get $ha)))
      (local.set $b1 (f64x2.mul (local.get $b1) (local.get $hb)))
      (local.set $a2 (f64x2.mul (local.get $a2) (local.get $ha)))
      (local.set $b2 (f64x2.mul (local.get $b2) (local.get $hb)))
      (local.set $a3 (f64x2.mul (local.get $a3) (local.get $ha)))
      (local.set $b3 (f64x2.mul (local.get $b3) (local.get $hb)))
      (local.set $a4 (f64x2.mul (local.get $a4) (local.get $ha)))
      (local.set $b4 (f64x2.mul (local.get $b4) (local.get $hb)))
      (local.set $pa (f64x2.mul (local.get $pa) (local.get $ha)))
      (local.set $pb (f64x2.mul (local.get $pb) (local.get $hb)))))
  ;; the widths: kT over the mass or the moment, and travel's weight of 3 off
  (local.set $x (f64x2.splat (f64.mul (local.get $kt) (global.get $m_ACCEL))))
  (local.set $a4
    (f64x2.mul (local.get $a4)
      (f64x2.div
        (f64x2.mul (local.get $x)
          (v128.load64_lane offset=40 1 (global.get $UW5) (v128.load64_zero offset=328 (global.get $UW5))))
        (v128.const f64x2 3.0 1.0))))
  (local.set $b4 (f64x2.mul (local.get $b4) (f64x2.mul (local.get $x) (v128.load offset=48 (global.get $UW5)))))
  ;; the turning's own part, (action^2 / 24) (Ix/(Iy Iz) + Iy/(Iz Ix) + Iz/(Ix Iy)), over kT
  (local.set $ix (f64.load offset=64 (global.get $UW5)))
  (local.set $iy (f64.load offset=72 (global.get $UW5)))
  (local.set $iz (f64.load offset=80 (global.get $UW5)))
  (local.set $part
    (f64.div
      (f64.mul
        (f64.div
          (f64.mul (f64.mul (local.get $act) (local.get $act)) (global.get $m_ACCEL))
          (f64.const 24.0))
        (f64.add
          (f64.add
            (f64.div (local.get $ix) (f64.mul (local.get $iy) (local.get $iz)))
            (f64.div (local.get $iy) (f64.mul (local.get $iz) (local.get $ix))))
          (f64.div (local.get $iz) (f64.mul (local.get $ix) (local.get $iy)))))
      (local.get $kt)))
  (local.set $p (i32.add (global.get $UW5) (i32.const 128)))
  (call $u_put (local.get $p) (local.get $a0) (local.get $b0)
    (f64.sub (call $u_all (local.get $a0) (local.get $b0)) (local.get $part)))
  (call $u_put (i32.add (local.get $p) (i32.const 8)) (local.get $a1) (local.get $b1)
    (f64.sub (call $u_all (local.get $a1) (local.get $b1)) (local.get $part)))
  (call $u_put (i32.add (local.get $p) (i32.const 16)) (local.get $a2) (local.get $b2)
    (call $u_all (local.get $a2) (local.get $b2)))
  (call $u_put (i32.add (local.get $p) (i32.const 24)) (local.get $a3) (local.get $b3)
    (call $u_all (local.get $a3) (local.get $b3)))
  (call $u_put (i32.add (local.get $p) (i32.const 32)) (local.get $a4) (local.get $b4) (f64.const 0.0))
  (f64.store offset=120 (global.get $UW5) (local.get $t))  ;; the count's temperature
  ;; the heats, the whole's (3 travel + x + y + z) / 6, and the pushes' first order with its sum
  (local.set $p (global.get $UW5))
  (f64.store offset=360 (local.get $p) (f64x2.extract_lane 0 (local.get $ha)))
  (f64.store offset=368 (local.get $p) (f64x2.extract_lane 1 (local.get $ha)))
  (f64.store offset=376 (local.get $p) (f64x2.extract_lane 0 (local.get $hb)))
  (f64.store offset=384 (local.get $p) (f64x2.extract_lane 1 (local.get $hb)))
  (f64.store offset=392 (local.get $p)
    (f64.div
      (f64.add
        (f64.add
          (f64.add
            (f64.mul (f64.const 3.0) (f64x2.extract_lane 0 (local.get $ha)))
            (f64x2.extract_lane 1 (local.get $ha)))
          (f64x2.extract_lane 0 (local.get $hb)))
        (f64x2.extract_lane 1 (local.get $hb)))
      (f64.const 6.0)))
  (f64.store offset=400 (local.get $p) (f64x2.extract_lane 0 (local.get $pa)))
  (f64.store offset=408 (local.get $p) (f64x2.extract_lane 1 (local.get $pa)))
  (f64.store offset=416 (local.get $p) (f64x2.extract_lane 0 (local.get $pb)))
  (f64.store offset=424 (local.get $p) (f64x2.extract_lane 1 (local.get $pb)))
  (f64.store offset=432 (local.get $p) (call $u_all (local.get $pa) (local.get $pb))))

;; $u_step(t) -> i32 (export "u_step"): the step that the count takes the walk to have made (STEP.md B4; referee
;; `Mirror::c_step`). A start writes the walk's own. Zero gives S5n's count.
;;   t: picoseconds, 0 to the time between two readings.
;; Result: 0; -1 when refused, by the first code that holds: 5 before a start; 10 a t under 0, over the time between
;; two readings, or no number. Writes the step's word, |t|, so a zero of either sign is +0.0.
;; Must not break: the results of the last count stand until the next u_count.
(func $u_step (export "u_step") (param $t f64) (result i32)
  (if (i32.eqz (i32.load offset=12 (global.get $UW5))) (then (return (call $u_refuse (i32.const 5)))))  ;; on
  (if
    (i32.eqz
      (i32.and
        (f64.ge (local.get $t) (f64.const 0.0))
        (f64.le (local.get $t) (f64.load offset=336 (global.get $UW5)))))
    (then (return (call $u_refuse (i32.const 10)))))
  (f64.store offset=352 (global.get $UW5) (f64.abs (local.get $t)))
  (i32.const 0))

;; $u_count(T) -> i32 (export "u_count"): the count of what has been heard, at T kelvin, under the step in the word
;; (COUNT.md B7 and STEP.md B5; referee `Mirror::c_count`).
;; Result: 0; -1 when refused, by the first code that holds: 5 before a start; 6 a T outside 1 to 10,000 or a NaN; 7
;; fewer than 512 readings; 9 a motion whose reading times itself sums to nothing.
;; Writes the shares, the results and the count's temperature.
;; Must not break: a refused call leaves the last count as it stands.
(func $u_count (export "u_count") (param $t f64) (result i32)
  (local $u i32)
  (local.set $u (global.get $UW5))
  (if (i32.eqz (i32.load offset=12 (local.get $u))) (then (return (call $u_refuse (i32.const 5)))))  ;; on
  (if (i32.eqz (i32.and (f64.ge (local.get $t) (f64.const 1.0)) (f64.le (local.get $t) (f64.const 10000.0))))
    (then (return (call $u_refuse (i32.const 6)))))
  (if (i64.lt_s (i64.load offset=24 (local.get $u)) (i64.const 512))  ;; taken
    (then (return (call $u_refuse (i32.const 7)))))
  (if
    (i32.eqz
      (i32.and
        (i32.and
          (f64.gt (f64.load offset=0x1800 (local.get $u)) (f64.const 0.0))
          (f64.gt (f64.load offset=0x1808 (local.get $u)) (f64.const 0.0)))
        (i32.and
          (f64.gt (f64.load offset=0x1810 (local.get $u)) (f64.const 0.0))
          (f64.gt (f64.load offset=0x1818 (local.get $u)) (f64.const 0.0)))))
    (then (return (call $u_refuse (i32.const 9)))))
  (call $u_shares)
  (call $u_weigh (local.get $t))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; COUNT.md B8: the reads

;; $u_read(kind, motion) -> f64 (export "u_read"): a result of the last count (referee `Mirror::u_read`).
;;   kind: 0 the free energy the count adds, over kT; 1 the energy with the shares held, over kT; 2 the heat capacity
;;   with the shares held, over k; 3 the free energy's first order, over kT; 4 the width squared, a direction of
;;   travel in angstrom^2, a turning in radian^2, 0.0 for the whole; S5c's 5 the first order that the walk's own
;;   pushes show, over kT (STEP.md B6; referee `Mirror::c_read`), 0.0 at a step of zero.
;;   motion: 0 travel, 1 to 3 turning about x, y, z, 4 the whole.
;; Result: 0.0 out of range and before a count.
(func $u_read (export "u_read") (param $kind i32) (param $motion i32) (result f64)
  (if (i32.gt_u (local.get $motion) (i32.const 4)) (then (return (f64.const 0.0))))
  (if (i32.eq (local.get $kind) (i32.const 5))
    (then
      (return (f64.load offset=400 (i32.add (global.get $UW5) (i32.shl (local.get $motion) (i32.const 3)))))))
  (if (i32.gt_u (local.get $kind) (i32.const 4)) (then (return (f64.const 0.0))))
  (f64.load offset=128
    (i32.add (global.get $UW5)
      (i32.shl (i32.add (i32.mul (local.get $motion) (i32.const 5)) (local.get $kind)) (i32.const 3)))))

;; $u_heat(motion) -> f64 (export "u_heat"): the heat of a motion's speeds over the heat of the soft motions' places,
;; as the last count read it (STEP.md B6; referee `Mirror::c_heat`): 3 or 1 over the sum of the motion's weighed
;; shares. The walk's own temperature is the temperature of its speeds over the whole's heat.
;;   motion: 0 travel, 1 to 3 turning about x, y, z, 4 the whole, (3 travel + x + y + z) / 6.
;; Result: 0.0 out of range, at a step of zero and before a count.
(func $u_heat (export "u_heat") (param $motion i32) (result f64)
  (if (i32.gt_u (local.get $motion) (i32.const 4)) (then (return (f64.const 0.0))))
  (f64.load offset=360 (i32.add (global.get $UW5) (i32.shl (local.get $motion) (i32.const 3)))))

;; $u_power(j, motion) -> f64 (export "u_power"): the share of the heat at frequency j (referee `Mirror::u_power`).
;;   j: 0 to 1,023. motion: 0 travel, whose shares sum to 3; 1 to 3 a turning, to 1; 4 the four together, to 6.
;; Result: 0.0 out of range and before a count.
(func $u_power (export "u_power") (param $j i32) (param $motion i32) (result f64)
  (local $p i32)
  (if (i32.or (i32.gt_u (local.get $j) (i32.const 1023)) (i32.gt_u (local.get $motion) (i32.const 4)))
    (then (return (f64.const 0.0))))
  (local.set $p (i32.add (global.get $UW5) (i32.shl (local.get $j) (i32.const 5))))
  (if (i32.lt_u (local.get $motion) (i32.const 4))
    (then
      (return (f64.load offset=0x8000 (i32.add (local.get $p) (i32.shl (local.get $motion) (i32.const 3)))))))
  (call $u_all (v128.load offset=0x8000 (local.get $p)) (v128.load offset=0x8010 (local.get $p))))

;; $u_wave(j) -> f64 (export "u_wave"): frequency j in waves a centimetre, j / (2048 x the time between readings x the
;; speed of light) (referee `Mirror::u_wave`).
;;   j: 0 to 1,023. Result: 0.0 out of range and before a start.
(func $u_wave (export "u_wave") (param $j i32) (result f64)
  (if (i32.or (i32.eqz (i32.load offset=12 (global.get $UW5))) (i32.gt_u (local.get $j) (i32.const 1023)))  ;; on
    (then (return (f64.const 0.0))))
  (f64.div (f64.convert_i32_s (local.get $j))
    (f64.mul (f64.mul (f64.const 2048.0) (f64.load offset=336 (global.get $UW5))) (global.get $u_LIGHT))))

;; $u_width(site) -> f64 (export "u_width"): the square of the width a direction that the count adds to a nucleus,
;; angstrom^2 (referee `Mirror::u_width`): a third of three times travel's and of each turning's times the square of
;; the nucleus's distance from the turning's axis.
;;   site: 0 the oxygen, 1 and 2 the hydrogens. Result: 0.0 out of range and before a count.
(func $u_width (export "u_width") (param $site i32) (result f64)
  (local $u i32) (local $zz f64) (local $xx f64)
  (if (i32.gt_u (local.get $site) (i32.const 2)) (then (return (f64.const 0.0))))
  (local.set $u (global.get $UW5))
  (if (local.get $site)
    (then
      (local.set $zz (f64.mul (f64.load offset=96 (local.get $u)) (f64.load offset=96 (local.get $u))))
      (local.set $xx (f64.mul (f64.load offset=104 (local.get $u)) (f64.load offset=104 (local.get $u)))))
    (else (local.set $zz (f64.mul (f64.load offset=88 (local.get $u)) (f64.load offset=88 (local.get $u))))))
  (f64.div
    (f64.add
      (f64.add
        (f64.add
          (f64.mul (f64.const 3.0) (f64.load offset=160 (local.get $u)))
          (f64.mul (f64.load offset=200 (local.get $u)) (local.get $zz)))
        (f64.mul (f64.load offset=240 (local.get $u)) (f64.add (local.get $xx) (local.get $zz))))
      (f64.mul (f64.load offset=280 (local.get $u)) (local.get $xx)))
    (f64.const 3.0)))

;; $u_action() -> f64 (export "u_action"): the unit of action over a whole turn, kJ/mol ps; 0.0 before a start.
(func $u_action (export "u_action") (result f64) (f64.load offset=32 (global.get $UW5)))

;; $u_taken() -> i64 (export "u_taken"): the readings since the start.
(func $u_taken (export "u_taken") (result i64) (i64.load offset=24 (global.get $UW5)))

;; $u_refusals() -> i32 (export "u_refusals"): the calls refused.
(func $u_refusals (export "u_refusals") (result i32) (i32.load offset=0 (global.get $UW5)))

;; $u_why() -> i32 (export "u_why"): the code of the last refusal, 0 before one.
(func $u_why (export "u_why") (result i32) (i32.load offset=4 (global.get $UW5)))

;; $u_digest() -> i64 (export "u_digest"): FNV-1a 64 of the first page past refusals and why, then of the row taken
;; last (COUNT.md B8; referee `Mirror::u_digest`). It holds the words, the names, the sums, the cosines, the shares
;; and the results.
(func $u_digest (export "u_digest") (result i64)
  (local $h i64) (local $taken i64)
  (local.set $h (call $m_fnv (i32.add (global.get $UW5) (i32.const 8)) (i32.const 65528)))
  (local.set $taken (i64.load offset=24 (global.get $UW5)))  ;; taken
  (if (i64.eqz (local.get $taken)) (then (return (local.get $h))))
  (call $m_fnv_on (local.get $h)
    (call $u_row_at (i32.sub (i32.wrap_i64 (local.get $taken)) (i32.const 1)))
    (call $u_row_bytes)))
