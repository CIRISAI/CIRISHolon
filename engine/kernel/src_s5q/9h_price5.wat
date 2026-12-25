;; =====================================================================================================
;; 9h_price5.wat -- tier S5q, the allocator's price for each composite.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Outside what the frame follows atom by atom, a composite keeps its centre's motion and banks the
;;   rest. The allocator chooses which composites to follow under a budget of marks, a mark a site.
;;   This fragment gives each composite a price: the energy of the motion its carriage does not carry
;;   that is its molecules moving as wholes, in whole units. The allocator then takes the most price a
;;   mark first. What the law keeps fine whatever is asked is taken first and counted.
;;
;; WHY IT EXISTS.
;;   Queue item 5 of BUILD_MODE.md section 10 (campaign 151): the allocator read 1 for every composite,
;;   so the nearest won and no composite's own motion was asked. The brief is briefs/PRICE.md; its
;;   tests Q0 to Q12 read this fragment, and its section 6 is the first measurement of the worth.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "We can follow the
;;   drop without following every atom." The price says which atoms to follow first. The rung's live
;;   scene is drawn by holon-draw-ladder; this fragment draws nothing. Straight line: no step of its
;;   own; it prices the composites step 7 forms.
;;
;; LEAN.
;;   none that this fragment computes. lean/CIRISHolon/Budget.lean `horizonBudget_eq_geom` (an error
;;   over n steps is the step's error times a geometric sum) is why the worth is read at frame 8
;;   (PRICE.md section 2).
;;
;; SPEC.    engine/kernel/briefs/PRICE.md B1 to B9; SPEC_S5.md section 10 item 4 and Amendment 13
;;          item 3 (m_alloc, whose rows, order and marks these are), section 5 (COARSEN and REFINE),
;;          Amendment 21 item 5 (the guard), Amendment 23 item 2 (a composite's members).
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/price.rs: `Mirror::q_alloc`, `q_count`,
;;          `q_spent`, `q_heldmarks`, `q_over`, `q_read`, `q_energy`, `q_trans`, `q_take`,
;;          `q_refusals`, `q_why`, `q_digest`; `q_before` is its free function of that name. Written
;;          from the brief and held the other way: the rows a vector, the order a library sort, the
;;          spend in wider whole numbers. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of src_s5q/00_memory.wat).
;;   $QW5 0x49C0000, 4,096 bytes, the price's words (B2):
;;        0 qrefusals, 4 qwhy            i32   which nothing sets back
;;        8 qcalls                       i64   the calls not refused
;;       16 qn, 20 qsel                  i32   the candidates and the selector of the last call taken
;;       24 qbudget                      i64
;;       32 qspent, 40 qheld, 48 qover   i64   marks
;;       56 qtaken, 60 qcap              i32
;;     every other byte 0.
;;   $QROW5 0x49C1000, 1,440 x 64 bytes, a candidate's row (B3):
;;        0 first, 4 g                   i32   the lowest member, the members
;;        8 dist                         f64   angstrom
;;       16 work, 24 read                i64   the sites, the price
;;       32 take, 36 held                i32
;;       40 ke, 48 kt                    f64   kJ/mol
;;       56 coarse, 60 zero              i32
;;   $QORD5 0x49D8000, 1,440 x 4 bytes: the order, an i32 a place.
;;   Read, owned by 99_water5.wat: the header's n5 @640, framed5 @688, mode5 @692, fcx @696, fcy @704,
;;   fcz @712, fhalf @720, rule5 @928, guard5 @936; R5, V5, RELV5; MOL5 and the type rows through
;;   their accessors. Written, owned by 99_water5.wat: MOL5's afine @24 of every molecule, the word
;;   m_alloc writes. No other byte below $QW5 is written.
;;
;; CALLS.     $m_lowest, $m_member, $m_after, $m_centre, $m_image, $m_dot, $m_beyond, $m_mol, $m_row,
;;            $m_nsites, $m_mass, $m_site, $m_fnv_on (99_water5.wat). Globals read: $HEAD0, $R5, $V5,
;;            $RELV5, $QW5, $QROW5, $QORD5, $m_ACCEL.
;; CALLED BY. nothing.
;; EXPORTS.   q_alloc, q_count, q_spent, q_heldmarks, q_over, q_read, q_energy, q_trans, q_take,
;;            q_refusals, q_why, q_digest.
;; CERTIFIED. S5Q_RESULTS.md; pins5q.json, pins5q_w.json and their digest file pins5q.sha256;
;;            gate5q.mjs and plants5q.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The candidates by lowest member ascending. A composite's members by $m_member and $m_after from
;;   its lowest, each member's sites ascending below its row's nsites. Every sum from 0.0 in that
;;   order: the carriage's momentum and mass; ke a site at a time; a member's momentum and mass; kt a
;;   member at a time. A term of ke is ((0.5 mass) ((ux ux + uy uy) + uz uz)) / ACCEL, and of kt the
;;   same with the member's mass and its mean velocity. The price is the truncation of kt 2^20, read
;;   only below 2^40. The order is a selection: each place takes the best of what is left, each
;;   compared with the best so far. A refused call writes qrefusals and qwhy and nothing else.
;;
;; CONSTANTS.
;;   $q_UNIT = 0x1p+20 = 1048576.0: units a kJ/mol, so a unit is 2^-20 kJ/mol (PRICE.md section 3).
;;   $q_CAPF = 0x1p+40 = 1099511627776.0 and $q_CAP = 0x10000000000 = 1099511627776: the cap, 2^40
;;   units, as the double the comparison reads and as the price stored.
;;   0xcbf29ce484222325: the FNV-1a 64 offset basis (q_digest).
;;   64 and 4 (shifts by 6 and 2): a row's bytes and an order entry's. 56: the words' bytes 8 to 63.
;; =====================================================================================================

(global $q_UNIT f64 (f64.const 0x1p+20))
(global $q_CAPF f64 (f64.const 0x1p+40))
(global $q_CAP  i64 (i64.const 0x10000000000))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $q_refuse(code) -> i32: a refusal (PRICE.md B8; referee `q_refuse`).
;;   code: 1 to 5, why the call is refused.
;; Result: -1.  Reads: qrefusals.  Writes: qrefusals, qwhy.
;; Must not break: nothing else is written.
(func $q_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $QW5)
    (i32.add (i32.load offset=0 (global.get $QW5)) (i32.const 1)))  ;; qrefusals
  (i32.store offset=4 (global.get $QW5) (local.get $code))  ;; qwhy
  (i32.const -1))

;; $q_row(i) -> i32: the address of candidate i's row, $QROW5 + 64 i (PRICE.md B3).
;;   i: a candidate, 0 to 1,439.
(func $q_row (param $i i32) (result i32)
  (i32.add (global.get $QROW5) (i32.shl (local.get $i) (i32.const 6))))

;; $q_ord(i) -> i32: the address of place i of the order, $QORD5 + 4 i (PRICE.md B6).
;;   i: a place, 0 to 1,439.
(func $q_ord (param $i i32) (result i32)
  (i32.add (global.get $QORD5) (i32.shl (local.get $i) (i32.const 2))))

;; ---------------------------------------------------------------------------------------------
;; PRICE.md B5: the two energies and the units

;; $q_energies(m, coarse, ground) -> f64, f64: the two energies of the composite whose lowest member is
;; m (PRICE.md B5; referee `q_energies`): of the motion its carriage does not carry, all of it, and
;; the part that is its member molecules moving as wholes.
;;   m: the lowest member. coarse: 1 iff the composite is coarse. ground: 1 iff rule5 is 3.
;; Results in order: ke, kt, kJ/mol.  Reads: n5, V5, RELV5, MOL5 and the rows through their accessors.
;; Writes: nothing.
;; Must not break: the members as COARSEN walks them, each member's sites ascending below its nsites;
;; every sum from 0.0 in that order; a term's grouping as the header has it. The carriage's velocity
;; is formed by COARSEN's own arithmetic, so it has the bits a hand-up at this state forms.
(func $q_energies (param $m i32) (param $coarse i32) (param $ground i32) (result f64 f64)
  (local $n i32) (local $mm i32) (local $k i32) (local $ns i32) (local $row i32) (local $c i32)
  (local $pv i32) (local $pr i32) (local $object i32)
  (local $mk f64) (local $px f64) (local $py f64) (local $pz f64) (local $mt f64)
  (local $vcx f64) (local $vcy f64) (local $vcz f64)
  (local $ux f64) (local $uy f64) (local $uz f64)
  (local $qx f64) (local $qy f64) (local $qz f64) (local $mq f64)
  (local $ke f64) (local $kt f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  ;; an object: a fine composite under a law that carries a composite's own velocity
  (local.set $object (i32.eqz (i32.or (local.get $coarse) (local.get $ground))))
  ;; 1. THE CARRIAGE'S VELOCITY of an object, as a hand-up would form it now: the momentum P and the
  ;; mass mt, from 0.0 (the locals' start), member then site ascending; vc = P / mt an axis
  (if (local.get $object)
    (then
      (local.set $mm (local.get $m))
      ;; one pass: a member mm of m's composite
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $mm) (local.get $n)))
          (if (call $m_member (local.get $m) (local.get $mm))
            (then
              (local.set $row (call $m_row (local.get $mm)))
              (local.set $ns (call $m_nsites (local.get $row)))
              (local.set $k (i32.const 0))
              ;; one pass: site k of the member
              (block $kd
                (loop $kl
                  (br_if $kd (i32.ge_u (local.get $k) (local.get $ns)))
                  (local.set $pv (i32.add (global.get $V5)
                    (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k)))))
                  (local.set $mk (call $m_mass (local.get $row) (local.get $k)))
                  (local.set $px (f64.add (local.get $px) (f64.mul (local.get $mk) (f64.load offset=0 (local.get $pv)))))
                  (local.set $py (f64.add (local.get $py) (f64.mul (local.get $mk) (f64.load offset=8 (local.get $pv)))))
                  (local.set $pz (f64.add (local.get $pz) (f64.mul (local.get $mk) (f64.load offset=16 (local.get $pv)))))
                  (local.set $mt (f64.add (local.get $mt) (local.get $mk)))
                  (local.set $k (i32.add (local.get $k) (i32.const 1)))
                  (br $kl)))))
          (local.set $mm (call $m_after (local.get $mm) (local.get $n)))
          (br $sl)))
      (local.set $vcx (f64.div (local.get $px) (local.get $mt)))
      (local.set $vcy (f64.div (local.get $py) (local.get $mt)))
      (local.set $vcz (f64.div (local.get $pz) (local.get $mt)))))
  ;; 2. THE TWO ENERGIES. ke and kt from 0.0 (the locals' start)
  (local.set $mm (local.get $m))
  ;; one pass: a member mm of m's composite
  (block $td
    (loop $tl
      (br_if $td (i32.ge_u (local.get $mm) (local.get $n)))
      (if (call $m_member (local.get $m) (local.get $mm))
        (then
          (local.set $row (call $m_row (local.get $mm)))
          (local.set $ns (call $m_nsites (local.get $row)))
          ;; the member's momentum q and mass mq, from 0.0
          (local.set $qx (f64.const 0.0))
          (local.set $qy (f64.const 0.0))
          (local.set $qz (f64.const 0.0))
          (local.set $mq (f64.const 0.0))
          (local.set $k (i32.const 0))
          ;; one pass: site k of the member
          (block $ud
            (loop $ul
              (br_if $ud (i32.ge_u (local.get $k) (local.get $ns)))
              (local.set $c (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k))))
              (local.set $pv (i32.add (global.get $V5) (local.get $c)))
              (local.set $pr (i32.add (global.get $RELV5) (local.get $c)))
              (local.set $mk (call $m_mass (local.get $row) (local.get $k)))
              ;; u, the velocity the carriage does not carry, by the composite's state and the law
              (if (local.get $coarse)
                (then
                  (if (local.get $ground)
                    (then
                      ;; coarse on the ground: the carriage rests, so the site's own and the bank
                      (local.set $ux (f64.add (f64.load offset=0 (local.get $pv)) (f64.load offset=0 (local.get $pr))))
                      (local.set $uy (f64.add (f64.load offset=8 (local.get $pv)) (f64.load offset=8 (local.get $pr))))
                      (local.set $uz (f64.add (f64.load offset=16 (local.get $pv)) (f64.load offset=16 (local.get $pr)))))
                    (else
                      ;; coarse, an object: the bank
                      (local.set $ux (f64.load offset=0 (local.get $pr)))
                      (local.set $uy (f64.load offset=8 (local.get $pr)))
                      (local.set $uz (f64.load offset=16 (local.get $pr))))))
                (else
                  (if (local.get $ground)
                    (then
                      ;; fine on the ground: the site's own
                      (local.set $ux (f64.load offset=0 (local.get $pv)))
                      (local.set $uy (f64.load offset=8 (local.get $pv)))
                      (local.set $uz (f64.load offset=16 (local.get $pv))))
                    (else
                      ;; fine, an object: the site's own less the carriage's
                      (local.set $ux (f64.sub (f64.load offset=0 (local.get $pv)) (local.get $vcx)))
                      (local.set $uy (f64.sub (f64.load offset=8 (local.get $pv)) (local.get $vcy)))
                      (local.set $uz (f64.sub (f64.load offset=16 (local.get $pv)) (local.get $vcz)))))))
              ;; ke takes the site's term; the member's momentum and mass take the site
              (local.set $ke
                (f64.add (local.get $ke)
                  (f64.div
                    (f64.mul
                      (f64.mul (f64.const 0.5) (local.get $mk))
                      (call $m_dot (local.get $ux) (local.get $uy) (local.get $uz)
                        (local.get $ux) (local.get $uy) (local.get $uz)))
                    (global.get $m_ACCEL))))
              (local.set $qx (f64.add (local.get $qx) (f64.mul (local.get $mk) (local.get $ux))))
              (local.set $qy (f64.add (local.get $qy) (f64.mul (local.get $mk) (local.get $uy))))
              (local.set $qz (f64.add (local.get $qz) (f64.mul (local.get $mk) (local.get $uz))))
              (local.set $mq (f64.add (local.get $mq) (local.get $mk)))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $ul)))
          ;; the member's mean velocity U = q / mq an axis; kt takes the member's term
          (local.set $ux (f64.div (local.get $qx) (local.get $mq)))
          (local.set $uy (f64.div (local.get $qy) (local.get $mq)))
          (local.set $uz (f64.div (local.get $qz) (local.get $mq)))
          (local.set $kt
            (f64.add (local.get $kt)
              (f64.div
                (f64.mul
                  (f64.mul (f64.const 0.5) (local.get $mq))
                  (call $m_dot (local.get $ux) (local.get $uy) (local.get $uz)
                    (local.get $ux) (local.get $uy) (local.get $uz)))
                (global.get $m_ACCEL))))))
      (local.set $mm (call $m_after (local.get $mm) (local.get $n)))
      (br $tl)))
  (local.get $ke)
  (local.get $kt))

;; $q_units(e) -> i64: an energy in whole units of 2^-20 kJ/mol, capped (PRICE.md B5 item 3; referee
;; `q_alloc`, where the price is read).
;;   e: kJ/mol, never under 0.0.
;; Result: the units, 0 to 2^40.  Reads: qcap.  Writes: qcap, one more when the cap is read.
;; Must not break: the truncation is reached only below the cap, so a NaN and an infinity, which fail
;; the comparison, read the cap and no call traps.
(func $q_units (param $e f64) (result i64)
  (local $x f64)
  (local.set $x (f64.mul (local.get $e) (global.get $q_UNIT)))
  (if (f64.lt (local.get $x) (global.get $q_CAPF))
    (then (return (i64.trunc_f64_s (local.get $x)))))
  (i32.store offset=60 (global.get $QW5)
    (i32.add (i32.load offset=60 (global.get $QW5)) (i32.const 1)))  ;; qcap
  (global.get $q_CAP))

;; ---------------------------------------------------------------------------------------------
;; PRICE.md B6 to B8: the order, the spend, the call

;; $q_before(a, b) -> i32: 1 iff candidate a goes before candidate b in q_alloc's order, a not b
;; (PRICE.md B6; referee `q_before`): the held first; then read_a work_b against read_b work_a as i64
;; products, the greater first; then the nearer; then the lower index.
;;   a, b: candidates, rows of QROW5.  Reads: QROW5.
;; Must not break: the products do not wrap (a read is at most 2^40 and a work under 2^13); the
;; distances are compared as m_alloc compares them, so a minus zero is a zero.
(func $q_before (param $a i32) (param $b i32) (result i32)
  (local $pa i32) (local $pb i32) (local $l i64) (local $r i64) (local $da f64) (local $db f64)
  (local.set $pa (call $q_row (local.get $a)))
  (local.set $pb (call $q_row (local.get $b)))
  (if (i32.ne (i32.load offset=36 (local.get $pa)) (i32.load offset=36 (local.get $pb)))  ;; held
    (then (return (i32.eq (i32.load offset=36 (local.get $pa)) (i32.const 1)))))  ;; held
  ;; l = read_a work_b; r = read_b work_a
  (local.set $l (i64.mul (i64.load offset=24 (local.get $pa)) (i64.load offset=16 (local.get $pb))))
  (local.set $r (i64.mul (i64.load offset=24 (local.get $pb)) (i64.load offset=16 (local.get $pa))))
  (if (i64.ne (local.get $l) (local.get $r))
    (then (return (i64.gt_s (local.get $l) (local.get $r)))))
  (local.set $da (f64.load offset=8 (local.get $pa)))  ;; dist
  (local.set $db (f64.load offset=8 (local.get $pb)))  ;; dist
  (if (f64.ne (local.get $da) (local.get $db))
    (then (return (f64.lt (local.get $da) (local.get $db)))))
  (i32.lt_u (local.get $a) (local.get $b)))

;; q_alloc(sel, budget) -> i32 (export): choose which composites the allocator's frame holds fine, by a
;; budget of marks and each composite's price (PRICE.md B4 to B8; referee `Mirror::q_alloc`).
;;   sel: 0, every composite reads 1, the record's rule; 1, a composite reads its price.
;;   budget: marks, a mark a site, i64, 0 or above.
;; Result: the composites taken, or -1 on a refusal.
;; Reads: the header, R5, V5, RELV5, MOL5, the rows.  Writes: QW5, QROW5, QORD5, and MOL5's afine.
;; THE REFUSALS, the first that applies: 1 a selector that is not 0 or 1; 2 a budget under 0; 3 no
;; molecule; 4 a window frames the scene and its refresh reads no mark; 5 rule 2.
;; THE CANDIDATES, one a composite by its lowest member m ascending, row nc of QROW5: first, g, dist
;; and work as m_alloc forms them ($m_centre; the centre's distance from the focus, x and y reduced);
;; coarse; held, 1 iff the composite is a fine molecule in no element that the guard does not hand up;
;; ke and kt ($q_energies); read, 1 under selector 0 and the units of kt under selector 1; take 0.
;; THE ORDER into QORD5: the indices 0 to nc - 1, then a selection, at each place the best of what is
;; left by $q_before, each compared with the best so far.
;; THE SPEND, in order: a held candidate is taken whatever is left; another is taken iff its work is
;; within what is left. Nothing stops the pass, and what is left goes under 0 when the held are over
;; the budget. Then every member's afine <- its composite's take, and the words.
;; Must not break: a refused call returns before any other store; qcap is counted from 0 a call; the
;; candidates by lowest member ascending; bytes 60 to 63 of a row are zero.
(func $q_alloc (export "q_alloc") (param $sel i32) (param $budget i64) (result i32)
  (local $n i32) (local $m i32) (local $mm i32) (local $nc i32) (local $g i32) (local $sites i32)
  (local $p i32) (local $pc i32) (local $i i32) (local $j i32) (local $best i32) (local $t i32)
  (local $taken i32) (local $take i32) (local $coarse i32) (local $held i32) (local $ground i32)
  (local $guard i32)
  (local $work i64) (local $left i64) (local $spent i64) (local $heldm i64) (local $read i64)
  (local $cx f64) (local $cy f64) (local $cz f64)
  (local $dx f64) (local $dy f64) (local $dz f64)
  (local $wide f64) (local $ke f64) (local $kt f64)
  ;; THE REFUSALS
  (if (i32.gt_u (local.get $sel) (i32.const 1))
    (then (return (call $q_refuse (i32.const 1)))))
  (if (i64.lt_s (local.get $budget) (i64.const 0))
    (then (return (call $q_refuse (i32.const 2)))))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.le_s (local.get $n) (i32.const 0))
    (then (return (call $q_refuse (i32.const 3)))))
  (if (i32.and (i32.ne (i32.load offset=688 (global.get $HEAD0)) (i32.const 0))  ;; framed5
        (i32.eq (i32.load offset=692 (global.get $HEAD0)) (i32.const 1)))  ;; mode5
    (then (return (call $q_refuse (i32.const 4)))))
  (if (i32.eq (i32.load offset=928 (global.get $HEAD0)) (i32.const 2))  ;; rule5
    (then (return (call $q_refuse (i32.const 5)))))
  ;; the law: the ground under rule 3; the guard on under rule 2 or 3 with guard5 above 0.0, its
  ;; widened box's half-width fhalf + guard5 formed once a call
  (local.set $ground (i32.eq (i32.load offset=928 (global.get $HEAD0)) (i32.const 3)))  ;; rule5
  (local.set $guard
    (i32.and (i32.ge_s (i32.load offset=928 (global.get $HEAD0)) (i32.const 2))  ;; rule5
      (f64.gt (f64.load offset=936 (global.get $HEAD0)) (f64.const 0.0))))  ;; guard5
  (local.set $wide
    (f64.add (f64.load offset=720 (global.get $HEAD0)) (f64.load offset=936 (global.get $HEAD0))))  ;; fhalf, guard5
  (i32.store offset=60 (global.get $QW5) (i32.const 0))  ;; qcap
  ;; THE CANDIDATES. one pass: the composite whose lowest member is m
  (block $ad
    (loop $al
      (br_if $ad (i32.ge_u (local.get $m) (local.get $n)))
      (if (call $m_lowest (local.get $m))
        (then
          (call $m_centre (local.get $m))
          (local.set $sites) (local.set $g) (drop) (local.set $cz) (local.set $cy) (local.set $cx)
          ;; d = com - focus with com = ref + cm, ref the first member's first site; x and y reduced
          (local.set $p (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
          (local.set $dx
            (call $m_image
              (f64.sub (f64.add (f64.load offset=0 (local.get $p)) (local.get $cx))
                (f64.load offset=696 (global.get $HEAD0)))))  ;; fcx
          (local.set $dy
            (call $m_image
              (f64.sub (f64.add (f64.load offset=8 (local.get $p)) (local.get $cy))
                (f64.load offset=704 (global.get $HEAD0)))))  ;; fcy
          (local.set $dz
            (f64.sub (f64.add (f64.load offset=16 (local.get $p)) (local.get $cz))
              (f64.load offset=712 (global.get $HEAD0))))  ;; fcz
          ;; the composite's state, and whether the law keeps it fine whatever is asked
          (local.set $p (call $m_mol (local.get $m)))
          (local.set $coarse (i32.ne (i32.load offset=0 (local.get $p)) (i32.const 0)))  ;; coarse
          (local.set $held (i32.const 0))
          (if (i32.and (i32.eqz (local.get $coarse)) (i32.lt_s (i32.load offset=8 (local.get $p)) (i32.const 0)))  ;; grp
            (then
              (local.set $held (i32.const 1))
              (if (local.get $guard)
                (then
                  (if (call $m_beyond (local.get $m) (local.get $wide))
                    (then (local.set $held (i32.const 0))))))))
          (call $q_energies (local.get $m) (local.get $coarse) (local.get $ground))
          (local.set $kt) (local.set $ke)
          (local.set $read (i64.const 1))
          (if (local.get $sel)
            (then (local.set $read (call $q_units (local.get $kt)))))
          (local.set $pc (call $q_row (local.get $nc)))
          (i32.store offset=0 (local.get $pc) (local.get $m))  ;; first
          (i32.store offset=4 (local.get $pc) (local.get $g))  ;; g
          (f64.store offset=8 (local.get $pc)
            (f64.sqrt
              (call $m_dot (local.get $dx) (local.get $dy) (local.get $dz)
                (local.get $dx) (local.get $dy) (local.get $dz))))  ;; dist
          (i64.store offset=16 (local.get $pc) (i64.extend_i32_u (local.get $sites)))  ;; work
          (i64.store offset=24 (local.get $pc) (local.get $read))  ;; read
          (i32.store offset=32 (local.get $pc) (i32.const 0))  ;; take
          (i32.store offset=36 (local.get $pc) (local.get $held))  ;; held
          (f64.store offset=40 (local.get $pc) (local.get $ke))  ;; ke
          (f64.store offset=48 (local.get $pc) (local.get $kt))  ;; kt
          (i32.store offset=56 (local.get $pc) (local.get $coarse))  ;; coarse
          (i32.store offset=60 (local.get $pc) (i32.const 0))  ;; zero
          (local.set $nc (i32.add (local.get $nc) (i32.const 1)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $al)))
  ;; THE ORDER. one pass: QORD5[i] <- i
  (block $od
    (loop $ol
      (br_if $od (i32.ge_u (local.get $i) (local.get $nc)))
      (i32.store (call $q_ord (local.get $i)) (local.get $i))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ol)))
  ;; one pass: place i takes the best of places i to nc - 1
  (local.set $i (i32.const 0))
  (block $id
    (loop $il
      (br_if $id (i32.ge_u (local.get $i) (local.get $nc)))
      (local.set $best (local.get $i))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      ;; one pass: place j against the best so far
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (local.get $nc)))
          (if (call $q_before
                (i32.load (call $q_ord (local.get $j)))
                (i32.load (call $q_ord (local.get $best))))
            (then (local.set $best (local.get $j))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $t (i32.load (call $q_ord (local.get $i))))
      (i32.store (call $q_ord (local.get $i)) (i32.load (call $q_ord (local.get $best))))
      (i32.store (call $q_ord (local.get $best)) (local.get $t))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $il)))
  ;; THE SPEND. spent, heldm and taken from 0 (the locals' start). one pass: the candidate at place i
  (local.set $left (local.get $budget))
  (local.set $i (i32.const 0))
  (block $pd
    (loop $pl
      (br_if $pd (i32.ge_u (local.get $i) (local.get $nc)))
      (local.set $pc (call $q_row (i32.load (call $q_ord (local.get $i)))))
      (local.set $work (i64.load offset=16 (local.get $pc)))  ;; work
      (local.set $take (i32.const 0))
      (if (i32.load offset=36 (local.get $pc))  ;; held
        (then
          (local.set $take (i32.const 1))
          (local.set $heldm (i64.add (local.get $heldm) (local.get $work))))
        (else
          (if (i64.le_s (local.get $work) (local.get $left))
            (then (local.set $take (i32.const 1))))))
      (if (local.get $take)
        (then
          (local.set $spent (i64.add (local.get $spent) (local.get $work)))
          (local.set $left (i64.sub (local.get $left) (local.get $work)))
          (local.set $taken (i32.add (local.get $taken) (i32.const 1)))))
      (i32.store offset=32 (local.get $pc) (local.get $take))  ;; take
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $pl)))
  ;; THE MARKS. every member's afine <- its composite's take. one pass: candidate i and its members
  (local.set $i (i32.const 0))
  (block $fd
    (loop $fl
      (br_if $fd (i32.ge_u (local.get $i) (local.get $nc)))
      (local.set $pc (call $q_row (local.get $i)))
      (local.set $m (i32.load offset=0 (local.get $pc)))  ;; first
      (local.set $take (i32.load offset=32 (local.get $pc)))  ;; take
      (local.set $mm (local.get $m))
      ;; one pass: a member mm of m's composite
      (block $md
        (loop $ml
          (br_if $md (i32.ge_u (local.get $mm) (local.get $n)))
          (if (call $m_member (local.get $m) (local.get $mm))
            (then (i32.store offset=24 (call $m_mol (local.get $mm)) (local.get $take))))  ;; afine
          (local.set $mm (call $m_after (local.get $mm) (local.get $n)))
          (br $ml)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $fl)))
  ;; THE WORDS
  (i64.store offset=8 (global.get $QW5)
    (i64.add (i64.load offset=8 (global.get $QW5)) (i64.const 1)))  ;; qcalls
  (i32.store offset=16 (global.get $QW5) (local.get $nc))  ;; qn
  (i32.store offset=20 (global.get $QW5) (local.get $sel))  ;; qsel
  (i64.store offset=24 (global.get $QW5) (local.get $budget))  ;; qbudget
  (i64.store offset=32 (global.get $QW5) (local.get $spent))  ;; qspent
  (i64.store offset=40 (global.get $QW5) (local.get $heldm))  ;; qheld
  (i64.store offset=48 (global.get $QW5)
    (select
      (i64.sub (local.get $heldm) (local.get $budget))
      (i64.const 0)
      (i64.gt_s (local.get $heldm) (local.get $budget))))  ;; qover
  (i32.store offset=56 (global.get $QW5) (local.get $taken))  ;; qtaken
  (local.get $taken))

;; ---------------------------------------------------------------------------------------------
;; PRICE.md B9: the readings

;; q_count() -> i32 (export): the candidates of the last call taken (referee `q_count`). Reads qn.
(func $q_count (export "q_count") (result i32)
  (i32.load offset=16 (global.get $QW5)))  ;; qn

;; q_spent() -> i64 (export): the marks the last call taken spent (referee `q_spent`). Reads qspent.
(func $q_spent (export "q_spent") (result i64)
  (i64.load offset=32 (global.get $QW5)))  ;; qspent

;; q_heldmarks() -> i64 (export): the marks of what the law kept fine (referee `q_heldmarks`). Reads
;; qheld.
(func $q_heldmarks (export "q_heldmarks") (result i64)
  (i64.load offset=40 (global.get $QW5)))  ;; qheld

;; q_over() -> i64 (export): the held marks above the budget, or 0 (referee `q_over`). Reads qover.
(func $q_over (export "q_over") (result i64)
  (i64.load offset=48 (global.get $QW5)))  ;; qover

;; q_read(i) -> i64 (export): candidate i's price, or 0 outside the candidates (referee `q_read`).
;;   i: any i32; a candidate iff 0 <= i < qn, which one unsigned comparison reads.
;; Reads: qn, QROW5.
(func $q_read (export "q_read") (param $i i32) (result i64)
  (if (result i64) (i32.lt_u (local.get $i) (i32.load offset=16 (global.get $QW5)))  ;; qn
    (then (i64.load offset=24 (call $q_row (local.get $i))))  ;; read
    (else (i64.const 0))))

;; q_energy(i) -> f64 (export): candidate i's ke, kJ/mol, or 0.0 outside the candidates (referee
;; `q_energy`).   i: as q_read's.  Reads: qn, QROW5.
(func $q_energy (export "q_energy") (param $i i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $i) (i32.load offset=16 (global.get $QW5)))  ;; qn
    (then (f64.load offset=40 (call $q_row (local.get $i))))  ;; ke
    (else (f64.const 0.0))))

;; q_trans(i) -> f64 (export): candidate i's kt, kJ/mol, or 0.0 outside the candidates (referee
;; `q_trans`).   i: as q_read's.  Reads: qn, QROW5.
(func $q_trans (export "q_trans") (param $i i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $i) (i32.load offset=16 (global.get $QW5)))  ;; qn
    (then (f64.load offset=48 (call $q_row (local.get $i))))  ;; kt
    (else (f64.const 0.0))))

;; q_take(i) -> i32 (export): 1 iff candidate i is taken, 0 else and outside the candidates (referee
;; `q_take`).   i: as q_read's.  Reads: qn, QROW5.
(func $q_take (export "q_take") (param $i i32) (result i32)
  (if (result i32) (i32.lt_u (local.get $i) (i32.load offset=16 (global.get $QW5)))  ;; qn
    (then (i32.load offset=32 (call $q_row (local.get $i))))  ;; take
    (else (i32.const 0))))

;; q_refusals() -> i32 (export): the calls refused (referee `q_refusals`). Reads qrefusals.
(func $q_refusals (export "q_refusals") (result i32)
  (i32.load offset=0 (global.get $QW5)))  ;; qrefusals

;; q_why() -> i32 (export): the code of the last refusal, 0 before any (referee `q_why`). Reads qwhy.
(func $q_why (export "q_why") (result i32)
  (i32.load offset=4 (global.get $QW5)))  ;; qwhy

;; q_digest() -> i64 (export): FNV-1a 64 from the offset basis over the words' bytes 8 to 63, then the
;; qn rows, then the qn entries of the order (PRICE.md B9; referee `q_digest`).
;; Reads: QW5, QROW5, QORD5.
;; Must not break: the words first, then the rows, then the order, each in address order; qrefusals
;; and qwhy are not in it, so a refused call does not move it.
(func $q_digest (export "q_digest") (result i64)
  (local $qn i32)
  (local.set $qn (i32.load offset=16 (global.get $QW5)))  ;; qn
  (call $m_fnv_on
    (call $m_fnv_on
      (call $m_fnv_on (i64.const 0xcbf29ce484222325)
        (i32.add (global.get $QW5) (i32.const 8)) (i32.const 56))
      (global.get $QROW5) (i32.shl (local.get $qn) (i32.const 6)))
    (global.get $QORD5) (i32.shl (local.get $qn) (i32.const 2))))
