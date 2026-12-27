;; =====================================================================================================
;; 9v_look5.wat -- tier S5o, the looks at a force's power, the clocks they pick, and the beat.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A molecule is pushed by its near neighbours, by its far neighbours, and by what threes add. A push that changes
;;   slowly needs fewer looks. This fragment looks at the power of each of the three, one step after another. Three
;;   looks, the first, less twice the middle one, and the last, say what a longer step loses. From that each part
;;   takes the longest clock that loses little. The walk then beats: at one look a beat the far pairs push as many
;;   times over as the beat has steps, and the steps between make the near pairs and the threes alone.
;;
;; WHY IT EXISTS.
;;   A picosecond of the law with the third water in it costs less by the beat (briefs/LOOKS.md, FO1). Tests O0 to O7,
;;   gate5o.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   Looks.lean, `dropped`: half a step times the third look is what a step twice as long loses, which $o_third
;;   computes; `no_rule_of_two`: no two looks tell it; `beat_turns_back`: a beat of pushes is walked back by turning
;;   the velocities.
;;
;; SPEC.    engine/kernel/briefs/LOOKS.md, B1 to B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/look5.rs: the nine parts of its head comment, on `Mirror`. Bit
;;          for bit. The list is the kernel's own: it names pairs and changes no bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $OW5     0x6330000, 256 bytes, the head: i32 refusals @0, why @4; m @8, the steps a beat, 0 before a beat is set;
;;            j @12, the third water's looks a beat; s @16, the place in the beat; looks @20, the looks closed in the
;;            table; open @24, 1 while a look waits for its second velocity; split @28, 1 while a pass reads the
;;            weights; f64 tau @32, ps; the weights wn @40, wf @48, w3 @56; pot @64, the potential of the last common
;;            look, and level @72, the energy at one look, kJ/mol; own @80, the law's own step, ps; i64 at @88, steps5
;;            when the open look was made; f64 of the last pick: e @96, the root of the parts' squares @104 and of
;;            those that beat @112. The rest is zero.
;;   $OPUSH5  0x6340000, 3 x SITE_BYTES: the forces of the near pairs, the far pairs and the third water at the open
;;            look, as F5 has them.
;;   $OTAB5   0x6390000, 4,096 x 64 bytes, a look a row, eight f64: the powers of the three parts (kJ/mol/ps), the
;;            kinetic energy (kJ/mol), the temperature (K), three words 0.0.
;;   $OLIST5  0x5453800, the upper 313,344 bytes of $XWORK5, which no pass and no walk reads and x_fit alone writes,
;;            with no scene live: the list of a beat, laid again by every pass that has the far pairs. It holds from
;;            its last such pass until the head's zeros or the next beat:
;;            $OHEAD5 0x5453800, 64 bytes: held i32 @0, 1 while it holds; n i32 @4; its reach f64 @8 (angstrom); the
;;            box's side f64 @16.
;;            $OROWS5 0x5453840, 1,441 i32: where molecule i's entries start; the word after is where they end.
;;            $OFROM5 0x5454EC8, 1,440 x 24 bytes: the oxygens' places when it was laid.
;;            $OLIST5 0x545D5C8, 136,476 u16: the entries, j over i, rising, row after row.
;;   Read but owned by others: S5's header, $R5, $VB5, $MTYPE5, the type rows. Written but owned by others: $V5, by a
;;   change of clock; m_DT; $SCR5, by a pass.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_row, $m_nsites, $m_ncons, $m_mass, $m_forces, $m_step.
;; CALLED BY. 99_water5.wat: $m_forces calls $o_begins, $o_ends, $o_holds, $o_sixteen, $o_times and $o_weigh; $m_step
;;            $o_next; m_frame $o_frame; $m_zero_regions $o_close; m_set_frame and m_use_alloc $o_leave.
;; EXPORTS.   o_beat, o_beats, o_level, o_look, o_third, o_power, o_pick, o_why, o_refusals.
;; CERTIFIED. pins5o.json; gate5o.mjs, scripts5o.mjs, plants5o.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level. A
;;   sum runs over the molecules, their sites, then x, y and z. The list leaves every bit: it holds each pair that a
;;   scan finds, in the scan's order, or it is not read.
;;
;; CONSTANTS.
;;   20.25, 10.0   4.5 squared, and 5.5 squared less it, angstrom squared: where a pair goes from near to far.
;;   10.0, 15.0, 6.0   the weight over t from 0 to 1, 1 - t t t (10 - 15 t + 6 t t). 6.0 q again in its slope,
;;           2 x 30 / 10.
;;   0x1.47ae147ae147bp-6 = 0.02, a frame, ps. 0x1.47ae147ae147bp-9 = 0.0025, the pick's unit of a step, ps.
;;   0x1.47ae147ae147bp-10 = 0.00125, the looks' step, ps. 0x1.0624dd2f1a9fcp-11 = 0.0005 and 0x1.47ae147ae147bp-7 =
;;           0.01, the least and the most step, ps. 0x1p-40, how near a whole number of beats a frame holds.
;;   6.0, 16.0   the two bars: a part's looks under a sixth of kT over the root of n, a beat's under a sixteenth.
;;   0x1.3333333333333p-1 = 0.6, what the list holds past the reach, angstrom. 0x1.6e978d4fdf3b6p-4 = 0.0895, under
;;           the square of 0.3: the square of how far an oxygen goes before the list is left.
;;   4,096, 400  the table's rows, and the least that a pick reads. 72, 24  bytes of a molecule and of a site.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the pass (LOOKS.md B2)

;; $o_weigh(w, g, x, y, z) -> f64: a pair's 18 forces in SCR5 times its weight, and its weight's slope on the two
;; oxygens (referee `Share::weigh`): p = g (x, y, z), onto fi's first site and off fj's.
;;   w: the weight. g: the slope's factor times the pair's energy. x, y, z: the oxygens' separation, i less j.
;; Result: (|px| + |py|) + |pz|. Reads and writes the first 144 bytes of SCR5.
(func $o_weigh (param $w f64) (param $g f64) (param $x f64) (param $y f64) (param $z f64) (result f64)
  (local $s i32) (local $v v128) (local $px f64) (local $py f64) (local $pz f64) (local $p v128)
  (local.set $s (global.get $SCR5))
  (local.set $v (f64x2.splat (local.get $w)))
  (local.set $px (f64.mul (local.get $g) (local.get $x)))
  (local.set $py (f64.mul (local.get $g) (local.get $y)))
  (local.set $pz (f64.mul (local.get $g) (local.get $z)))
  (local.set $p (f64x2.replace_lane 1 (f64x2.splat (local.get $px)) (local.get $py)))
  (v128.store offset=0 (local.get $s)
    (f64x2.add (f64x2.mul (v128.load offset=0 (local.get $s)) (local.get $v)) (local.get $p)))
  (f64.store offset=16 (local.get $s)
    (f64.add (f64.mul (f64.load offset=16 (local.get $s)) (local.get $w)) (local.get $pz)))
  (v128.store offset=24 (local.get $s) (f64x2.mul (v128.load offset=24 (local.get $s)) (local.get $v)))
  (v128.store offset=40 (local.get $s) (f64x2.mul (v128.load offset=40 (local.get $s)) (local.get $v)))
  (v128.store offset=56 (local.get $s) (f64x2.mul (v128.load offset=56 (local.get $s)) (local.get $v)))
  (v128.store offset=72 (local.get $s)
    (f64x2.sub (f64x2.mul (v128.load offset=72 (local.get $s)) (local.get $v)) (local.get $p)))
  (f64.store offset=88 (local.get $s)
    (f64.sub (f64.mul (f64.load offset=88 (local.get $s)) (local.get $w)) (local.get $pz)))
  (v128.store offset=96 (local.get $s) (f64x2.mul (v128.load offset=96 (local.get $s)) (local.get $v)))
  (v128.store offset=112 (local.get $s) (f64x2.mul (v128.load offset=112 (local.get $s)) (local.get $v)))
  (v128.store offset=128 (local.get $s) (f64x2.mul (v128.load offset=128 (local.get $s)) (local.get $v)))
  (f64.add (f64.add (f64.abs (local.get $px)) (f64.abs (local.get $py))) (f64.abs (local.get $pz))))

;; $o_times(w): a pair's 18 forces in SCR5 times its weight, where the weight has no slope. No result.
(func $o_times (param $w f64)
  (local $s i32) (local $v v128)
  (local.set $s (global.get $SCR5))
  (local.set $v (f64x2.splat (local.get $w)))
  (v128.store offset=0 (local.get $s) (f64x2.mul (v128.load offset=0 (local.get $s)) (local.get $v)))
  (f64.store offset=16 (local.get $s) (f64.mul (f64.load offset=16 (local.get $s)) (local.get $w)))
  (v128.store offset=24 (local.get $s) (f64x2.mul (v128.load offset=24 (local.get $s)) (local.get $v)))
  (f64.store offset=40 (local.get $s) (f64.mul (f64.load offset=40 (local.get $s)) (local.get $w)))
  (v128.store offset=48 (local.get $s) (f64x2.mul (v128.load offset=48 (local.get $s)) (local.get $v)))
  (f64.store offset=64 (local.get $s) (f64.mul (f64.load offset=64 (local.get $s)) (local.get $w)))
  (v128.store offset=72 (local.get $s) (f64x2.mul (v128.load offset=72 (local.get $s)) (local.get $v)))
  (f64.store offset=88 (local.get $s) (f64.mul (f64.load offset=88 (local.get $s)) (local.get $w)))
  (v128.store offset=96 (local.get $s) (f64x2.mul (v128.load offset=96 (local.get $s)) (local.get $v)))
  (f64.store offset=112 (local.get $s) (f64.mul (f64.load offset=112 (local.get $s)) (local.get $w)))
  (v128.store offset=120 (local.get $s) (f64x2.mul (v128.load offset=120 (local.get $s)) (local.get $v)))
  (f64.store offset=136 (local.get $s) (f64.mul (f64.load offset=136 (local.get $s)) (local.get $w))))

;; $o_begins(rmol) -> f64: a pass that has the far pairs, under a beat, begins the list. Its reach is the steps'
;; between two looks, 5.5 angstrom or the third water's cut where that is longer and its row stands, and 0.6 more.
;;   rmol: the pass's own reach, angstrom. Result: the square of the list's reach; 0.0 where it is over rmol, and no
;;   list is laid. Reads n5, side5, ZROW5, R5. Writes OHEAD5 but its first word, which it zeroes, and OFROM5.
(func $o_begins (param $rmol f64) (result f64)
  (local $r f64) (local $m i32) (local $n i32) (local $to i32) (local $from i32)
  (i32.store offset=0 (global.get $OHEAD5) (i32.const 0))  ;; held
  (local.set $r (f64.const 5.5))
  (if (i32.eq (i32.load offset=0 (global.get $ZROW5)) (i32.const 8))
    (then (local.set $r (f64.max (local.get $r) (f64.load offset=56 (global.get $ZROW5))))))  ;; p5
  (local.set $r (f64.add (local.get $r) (f64.const 0x1.3333333333333p-1)))
  (if (i32.eqz (f64.le (local.get $r) (local.get $rmol))) (then (return (f64.const 0.0))))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (i32.store offset=4 (global.get $OHEAD5) (local.get $n))
  (f64.store offset=8 (global.get $OHEAD5) (local.get $r))
  (f64.store offset=16 (global.get $OHEAD5) (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  ;; one pass: molecule m's oxygen
  (local.set $from (global.get $R5))
  (local.set $to (global.get $OFROM5))
  (block $done
    (loop $place
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (v128.store offset=0 (local.get $to) (v128.load offset=0 (local.get $from)))
      (f64.store offset=16 (local.get $to) (f64.load offset=16 (local.get $from)))
      (local.set $from (i32.add (local.get $from) (i32.const 72)))
      (local.set $to (i32.add (local.get $to) (i32.const 24)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $place)))
  (f64.mul (local.get $r) (local.get $r)))

;; $o_ends(p): the list's end, at p past its last entry, and the word that says it holds. No result. The entries have
;; room: 136,476, 94 a molecule of the most, and $m_forces lays no list where it does not hold a row more.
(func $o_ends (param $p i32)
  (i32.store (i32.add (global.get $OROWS5) (i32.shl (i32.load offset=4 (global.get $OHEAD5)) (i32.const 2)))
    (local.get $p))
  (i32.store offset=0 (global.get $OHEAD5) (i32.const 1)))  ;; held

;; $o_holds(reach) -> i32: whether the list names every pair inside the reach. It does where it is of this many
;; molecules in this box, its own reach is 0.6 angstrom over this one, and no oxygen stands 0.3 angstrom from where it
;; stood: two oxygens are then nearer by less than 0.6. A place that is not a number is not under the bound.
;;   reach: angstrom. Result: 1 or 0. Reads OHEAD5, OFROM5, R5, n5, side5.
(func $o_holds (param $reach f64) (result i32)
  (local $m i32) (local $n i32) (local $at i32) (local $from i32) (local $d v128) (local $z f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.eqz
        (i32.and
          (i32.and (i32.eq (i32.load offset=0 (global.get $OHEAD5)) (i32.const 1))  ;; held
            (i32.eq (i32.load offset=4 (global.get $OHEAD5)) (local.get $n)))
          (i32.and
            (f64.ge (f64.load offset=8 (global.get $OHEAD5))
              (f64.add (local.get $reach) (f64.const 0x1.3333333333333p-1)))
            (f64.eq (f64.load offset=16 (global.get $OHEAD5)) (f64.load offset=648 (global.get $HEAD0))))))  ;; side5
    (then (return (i32.const 0))))
  (local.set $at (global.get $R5))
  (local.set $from (global.get $OFROM5))
  ;; one pass: molecule m's oxygen
  (block $done
    (loop $place
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $d (f64x2.sub (v128.load offset=0 (local.get $at)) (v128.load offset=0 (local.get $from))))
      (local.set $d (f64x2.mul (local.get $d) (local.get $d)))
      (local.set $z (f64.sub (f64.load offset=16 (local.get $at)) (f64.load offset=16 (local.get $from))))
      (if (i32.eqz
            (f64.lt
              (f64.add (f64.add (f64x2.extract_lane 0 (local.get $d)) (f64x2.extract_lane 1 (local.get $d)))
                (f64.mul (local.get $z) (local.get $z)))
              (f64.const 0x1.6e978d4fdf3b6p-4)))
        (then (return (i32.const 0))))
      (local.set $at (i32.add (local.get $at) (i32.const 72)))
      (local.set $from (i32.add (local.get $from) (i32.const 24)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $place)))
  (i32.const 1))

;; $o_sixteen(p, end, L, reach2, x, y, z) -> i32: THE PAIR TEST ON THE LIST'S NEXT SIXTEEN, the text of a block's test
;; in $m_forces operation for operation, on the molecules that the entries name.
;;   p: the first entry. end: past the row's last. L: the box's side. reach2: the square of the reach. x, y, z: the
;;   row's oxygen. Result: a bit for each of the sixteen inside the reach. Writes the six rows of SCR5 @1536.
(func $o_sixteen (param $p i32) (param $end i32) (param $L f64) (param $reach2 f64) (param $x f64) (param $y f64)
  (param $z f64) (result i32)
  (local $ra i32) (local $rb i32) (local $q i32) (local $pq i32) (local $bm i32) (local $left i32)
  (local $xv v128) (local $yv v128) (local $zv v128) (local $Lv v128) (local $near v128) (local $half v128)
  (local $sign v128) (local $one v128) (local $r2v v128) (local $ox v128) (local $oy v128) (local $oz v128)
  (local $sx v128) (local $sy v128) (local $quo v128) (local $qtr v128) (local $roo v128)
  (local.set $xv (f64x2.splat (local.get $x)))
  (local.set $yv (f64x2.splat (local.get $y)))
  (local.set $zv (f64x2.splat (local.get $z)))
  (local.set $Lv (f64x2.splat (local.get $L)))
  (local.set $near (f64x2.splat (f64.mul (f64.const 1.4999) (local.get $L))))
  (local.set $half (f64x2.splat (f64.mul (f64.const 0.5) (local.get $L))))
  (local.set $r2v (f64x2.splat (local.get $reach2)))
  (local.set $sign (v128.const i64x2 0x8000000000000000 0x8000000000000000))
  (local.set $one (v128.const f64x2 1.0 1.0))
  (local.set $pq (global.get $SCR5))
  (local.set $left (i32.shr_u (i32.sub (local.get $end) (local.get $p)) (i32.const 1)))
  ;; one pass: the entries q and q + 1; past the row's last an entry is some molecule's or none's, and its bit is left
  (loop $two
    (local.set $rb (i32.add (global.get $R5) (i32.mul (i32.load16_u offset=0 (local.get $p)) (i32.const 72))))
    (local.set $ra (i32.add (global.get $R5) (i32.mul (i32.load16_u offset=2 (local.get $p)) (i32.const 72))))
    (local.set $ox
      (f64x2.sub (local.get $xv)
        (v128.load64_lane offset=0 1 (local.get $ra) (v128.load64_zero offset=0 (local.get $rb)))))
    (local.set $oy
      (f64x2.sub (local.get $yv)
        (v128.load64_lane offset=8 1 (local.get $ra) (v128.load64_zero offset=8 (local.get $rb)))))
    (local.set $oz
      (f64x2.sub (local.get $zv)
        (v128.load64_lane offset=16 1 (local.get $ra) (v128.load64_zero offset=16 (local.get $rb)))))
    (if (i64x2.all_true
          (v128.and (f64x2.lt (f64x2.abs (local.get $ox)) (local.get $near))
            (f64x2.lt (f64x2.abs (local.get $oy)) (local.get $near))))
      (then
        (local.set $sx
          (v128.or (v128.and (local.get $ox) (local.get $sign))
            (v128.and (f64x2.ge (f64x2.abs (local.get $ox)) (local.get $half)) (local.get $Lv))))
        (local.set $sy
          (v128.or (v128.and (local.get $oy) (local.get $sign))
            (v128.and (f64x2.ge (f64x2.abs (local.get $oy)) (local.get $half)) (local.get $Lv)))))
      (else
        (local.set $quo (f64x2.div (local.get $ox) (local.get $Lv)))
        (local.set $qtr (f64x2.trunc (local.get $quo)))
        (local.set $sx
          (f64x2.mul (local.get $Lv)
            (v128.bitselect
              (f64x2.add (local.get $qtr) (v128.or (local.get $one) (v128.and (local.get $quo) (local.get $sign))))
              (local.get $qtr)
              (f64x2.ge (f64x2.abs (f64x2.sub (local.get $quo) (local.get $qtr))) (v128.const f64x2 0.5 0.5)))))
        (local.set $quo (f64x2.div (local.get $oy) (local.get $Lv)))
        (local.set $qtr (f64x2.trunc (local.get $quo)))
        (local.set $sy
          (f64x2.mul (local.get $Lv)
            (v128.bitselect
              (f64x2.add (local.get $qtr) (v128.or (local.get $one) (v128.and (local.get $quo) (local.get $sign))))
              (local.get $qtr)
              (f64x2.ge (f64x2.abs (f64x2.sub (local.get $quo) (local.get $qtr))) (v128.const f64x2 0.5 0.5)))))))
    (local.set $ox (f64x2.sub (local.get $ox) (local.get $sx)))
    (local.set $oy (f64x2.sub (local.get $oy) (local.get $sy)))
    (local.set $roo
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $ox) (local.get $ox)) (f64x2.mul (local.get $oy) (local.get $oy)))
        (f64x2.mul (local.get $oz) (local.get $oz))))
    (v128.store offset=1536 (local.get $pq) (local.get $ox))
    (v128.store offset=1664 (local.get $pq) (local.get $oy))
    (v128.store offset=1792 (local.get $pq) (local.get $oz))
    (v128.store offset=1920 (local.get $pq) (local.get $roo))
    (v128.store offset=2048 (local.get $pq) (local.get $sx))
    (v128.store offset=2176 (local.get $pq) (local.get $sy))
    (local.set $bm
      (i32.or (local.get $bm)
        (i32.shl (i64x2.bitmask (v128.not (f64x2.ge (local.get $roo) (local.get $r2v)))) (local.get $q))))
    (local.set $p (i32.add (local.get $p) (i32.const 4)))
    (local.set $pq (i32.add (local.get $pq) (i32.const 16)))
    (local.set $q (i32.add (local.get $q) (i32.const 2)))
    (br_if $two (i32.and (i32.lt_u (local.get $q) (i32.const 16)) (i32.lt_u (local.get $p) (local.get $end)))))
  (if (i32.lt_u (local.get $left) (i32.const 16))
    (then
      (local.set $bm
        (i32.and (local.get $bm) (i32.sub (i32.shl (i32.const 1) (local.get $left)) (i32.const 1))))))
  (local.get $bm))

;; ---------------------------------------------------------------------------------------------
;; the beat (LOOKS.md B3)

;; $o_weights(wn, wf, w3): the three weights into the head. No result.
(func $o_weights (param $wn f64) (param $wf f64) (param $w3 f64)
  (f64.store offset=40 (global.get $OW5) (local.get $wn))  ;; wn
  (f64.store offset=48 (global.get $OW5) (local.get $wf))  ;; wf
  (f64.store offset=56 (global.get $OW5) (local.get $w3)))  ;; w3

;; $o_next(): the beat's next place, before the step's pass, where the beat has more steps than one: s rises by 1 and
;; is 0 at m; wn = 1, wf = m where s is 0, else 0; w3 = m / j where that whole number divides s, else 0; split is 1.
;; $m_step sets it 0 after the pass. No result. Reads and writes the head.
(func $o_next
  (local $m i32) (local $s i32) (local $per i32)
  (local.set $m (i32.load offset=8 (global.get $OW5)))  ;; m
  (if (i32.lt_u (local.get $m) (i32.const 2)) (then (return)))
  (local.set $s (i32.add (i32.load offset=16 (global.get $OW5)) (i32.const 1)))  ;; s
  (if (i32.eq (local.get $s) (local.get $m)) (then (local.set $s (i32.const 0))))
  (i32.store offset=16 (global.get $OW5) (local.get $s))  ;; s
  (local.set $per (i32.div_u (local.get $m) (i32.load offset=12 (global.get $OW5))))  ;; j
  (call $o_weights (f64.const 1.0)
    (select (f64.const 0.0) (f64.convert_i32_u (local.get $m)) (local.get $s))
    (select (f64.const 0.0) (f64.convert_i32_u (local.get $per)) (i32.rem_u (local.get $s) (local.get $per))))
  (i32.store offset=28 (global.get $OW5) (i32.const 1)))  ;; split

;; $o_turn(h): every site's velocity by a push of h of the forces that stand: V5 = V5 + ((F5 a) h), a = ACCEL / mass,
;; the molecules ascending and their sites.
;;   h: ps, under 0 for a push taken back. No result. Reads n5, F5, the rows. Writes V5.
(func $o_turn (param $h f64)
  (local $m i32) (local $n i32) (local $k i32) (local $ns i32) (local $row i32) (local $pv i32) (local $pf i32)
  (local $a f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $done
    (loop $molecule
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $row (call $m_row (local.get $m)))
      (local.set $ns (call $m_nsites (local.get $row)))
      (local.set $k (i32.const 0))
      ;; one pass: site k
      (loop $site
        (local.set $pf (i32.add (i32.mul (local.get $m) (i32.const 72)) (i32.mul (local.get $k) (i32.const 24))))
        (local.set $pv (i32.add (global.get $V5) (local.get $pf)))
        (local.set $pf (i32.add (global.get $F5) (local.get $pf)))
        (local.set $a (f64.div (global.get $m_ACCEL) (call $m_mass (local.get $row) (local.get $k))))
        (v128.store offset=0 (local.get $pv)
          (f64x2.add (v128.load offset=0 (local.get $pv))
            (f64x2.mul (f64x2.mul (v128.load offset=0 (local.get $pf)) (f64x2.splat (local.get $a)))
              (f64x2.splat (local.get $h)))))
        (f64.store offset=16 (local.get $pv)
          (f64.add (f64.load offset=16 (local.get $pv))
            (f64.mul (f64.mul (f64.load offset=16 (local.get $pf)) (local.get $a)) (local.get $h))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $site (i32.lt_u (local.get $k) (local.get $ns))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $molecule))))

;; $o_clock(tau, m, j): THE CHANGE OF A CLOCK (referee, part 3). A velocity stands half a step behind its site: it is
;; brought to the look by half of the pushes that stand, the new clock is set and its pass made, and half of the new
;; pushes is taken back. Where the clock is one before and after and the step the same, the velocities stand.
;;   tau: ps. m, j: the steps and the third water's looks a beat. No result. Writes the head, m_DT, V5, and what a
;;   pass writes. No other word of the header is written.
(func $o_clock (param $tau f64) (param $m i32) (param $j i32)
  (local $same i32)
  (local.set $same
    (i32.and
      (i32.and (i32.eq (local.get $m) (i32.const 1))
        (i32.lt_u (i32.load offset=8 (global.get $OW5)) (i32.const 2)))  ;; m
      (i64.eq (i64.reinterpret_f64 (local.get $tau)) (i64.reinterpret_f64 (global.get $m_DT)))))
  (if (i32.eqz (local.get $same)) (then (call $o_turn (f64.mul (f64.const 0.5) (global.get $m_DT)))))
  (if (i32.eqz (i32.load offset=8 (global.get $OW5)))  ;; m
    (then (f64.store offset=80 (global.get $OW5) (global.get $m_DT))))  ;; own
  (f64.store offset=32 (global.get $OW5) (local.get $tau))  ;; tau
  (i32.store offset=8 (global.get $OW5) (local.get $m))  ;; m
  (i32.store offset=12 (global.get $OW5) (local.get $j))  ;; j
  (global.set $m_DT (local.get $tau))
  (i32.store offset=16 (global.get $OW5) (i32.const 0))  ;; s
  (i32.store offset=20 (global.get $OW5) (i32.const 0))  ;; looks
  (i32.store offset=24 (global.get $OW5) (i32.const 0))  ;; open
  (call $o_weights (f64.const 1.0) (f64.convert_i32_u (local.get $m))
    (f64.convert_i32_u (i32.div_u (local.get $m) (local.get $j))))
  (i32.store offset=28 (global.get $OW5) (i32.gt_u (local.get $m) (i32.const 1)))  ;; split
  (drop (call $m_forces))
  (i32.store offset=28 (global.get $OW5) (i32.const 0))  ;; split
  (if (i32.eqz (local.get $same)) (then (call $o_turn (f64.neg (f64.mul (f64.const 0.5) (local.get $tau)))))))

;; $o_close(): the head's zeros from @8 on, and m_DT the law's step where a beat took it (referee, part 4). The two
;; words of the refusals stand. No result.
(func $o_close
  (if (f64.ne (f64.load offset=80 (global.get $OW5)) (f64.const 0.0))  ;; own
    (then (global.set $m_DT (f64.load offset=80 (global.get $OW5)))))
  (call $m_zero (i32.add (global.get $OW5) (i32.const 8)) (i32.const 248))
  (i32.store offset=0 (global.get $OHEAD5) (i32.const 0)))  ;; held

;; $o_leave(): a frame is about to be set: the walk goes back to the law's step and a clock of one, and the head to
;; its zeros. No result.
(func $o_leave
  (if (i32.load offset=8 (global.get $OW5))  ;; m
    (then (call $o_clock (f64.load offset=80 (global.get $OW5)) (i32.const 1) (i32.const 1))))  ;; own
  (call $o_close))

;; $o_frame() -> i32: the steps of a frame of 20 fs: 8, or nearest(0.02 / m_DT) where a beat is set.
(func $o_frame (result i32)
  (if (i32.eqz (i32.load offset=8 (global.get $OW5))) (then (return (i32.const 8))))  ;; m
  (i32.trunc_f64_s (f64.nearest (f64.div (f64.const 0x1.47ae147ae147bp-6) (global.get $m_DT)))))

;; $o_refuse(code) -> i32: -1, with one more in refusals and code in why.
(func $o_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $OW5) (i32.add (i32.load offset=0 (global.get $OW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $OW5) (local.get $code))  ;; why
  (i32.const -1))

;; $o_bare() -> i32: the first two refusals: 1 no live scene, 2 a frame stands, 0 neither. Reads n5, framed5.
(func $o_bare (result i32)
  (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return (i32.const 1))))  ;; n5
  (i32.shl (i32.ne (i32.load offset=688 (global.get $HEAD0)) (i32.const 0)) (i32.const 1)))  ;; framed5

;; $o_uneven(tau, m, j) -> i32: 1 where no beat is so (code 4): m outside 1 to 8, j outside 1 to m or no divisor of
;; it, tau outside 0.0005 to 0.01 ps or not a number, or a beat B = m tau of which no whole number n over 0 has n B
;; within 0.02 x 2^-40 of 0.02.
(func $o_uneven (param $tau f64) (param $m i32) (param $j i32) (result i32)
  (local $b f64) (local $n f64)
  (if (i32.ge_u (i32.sub (local.get $m) (i32.const 1)) (i32.const 8)) (then (return (i32.const 1))))
  (if (i32.ge_u (i32.sub (local.get $j) (i32.const 1)) (local.get $m)) (then (return (i32.const 1))))
  (if (i32.rem_u (local.get $m) (local.get $j)) (then (return (i32.const 1))))
  (if (i32.eqz
        (i32.and (f64.ge (local.get $tau) (f64.const 0x1.0624dd2f1a9fcp-11))
          (f64.le (local.get $tau) (f64.const 0x1.47ae147ae147bp-7))))
    (then (return (i32.const 1))))
  (local.set $b (f64.mul (f64.convert_i32_u (local.get $m)) (local.get $tau)))
  (local.set $n (f64.nearest (f64.div (f64.const 0x1.47ae147ae147bp-6) (local.get $b))))
  (i32.or (f64.lt (local.get $n) (f64.const 1.0))
    (f64.gt
      (f64.abs (f64.sub (f64.mul (local.get $n) (local.get $b)) (f64.const 0x1.47ae147ae147bp-6)))
      (f64.mul (f64.const 0x1.47ae147ae147bp-6) (f64.const 0x1p-40)))))

;; $o_beat(tau, m, j) -> i32 (export "o_beat"): SET THE BEAT (LOOKS.md B3).
;;   tau: the step, ps. m: the steps a beat. j: the third water's looks a beat.
;; Result: 0; -1 when refused, with code 1, 2 or 4, and nothing else written.
(func $o_beat (export "o_beat") (param $tau f64) (param $m i32) (param $j i32) (result i32)
  (local $code i32)
  (local.set $code (call $o_bare))
  (if (local.get $code) (then (return (call $o_refuse (local.get $code)))))
  (if (call $o_uneven (local.get $tau) (local.get $m) (local.get $j))
    (then (return (call $o_refuse (i32.const 4)))))
  (call $o_clock (local.get $tau) (local.get $m) (local.get $j))
  (i32.const 0))

;; $o_beats(n) -> i32 (export "o_beats"): walk n beats, n max(m, 1) steps of m_DT.
;;   n: the beats, signed. Result: 0; -1 when refused, with code 1 or 2.
(func $o_beats (export "o_beats") (param $n i32) (result i32)
  (local $code i32) (local $s i32) (local $m i32)
  (local.set $code (call $o_bare))
  (if (local.get $code) (then (return (call $o_refuse (local.get $code)))))
  (local.set $m (i32.load offset=8 (global.get $OW5)))  ;; m
  (if (i32.eqz (local.get $m)) (then (local.set $m (i32.const 1))))
  ;; one pass: a beat
  (block $done
    (loop $beat
      (br_if $done (i32.le_s (local.get $n) (i32.const 0)))
      (local.set $s (i32.const 0))
      (loop $step
        (call $m_step (global.get $m_DT))
        (local.set $s (i32.add (local.get $s) (i32.const 1)))
        (br_if $step (i32.lt_u (local.get $s) (local.get $m))))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $beat)))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; the looks (LOOKS.md B4, B5)

;; $o_level() -> f64 (export "o_level"): the energy at one look, kJ/mol: the potential of the last common look that a
;; step has left, and the kinetic energy of the mean of the two velocities about it.
(func $o_level (export "o_level") (result f64) (f64.load offset=72 (global.get $OW5)))  ;; level

;; $o_row(q) -> i32: the address of look q of the table.
(func $o_row (param $q i32) (result i32)
  (i32.add (global.get $OTAB5) (i32.shl (local.get $q) (i32.const 6))))

;; $o_work(p) -> f64: the power of part p at the open look, kJ/mol/ps: the sum from 0.0 over the molecules, their
;; sites, x, y, z, one after the other, of f ((VB5 + V5) / 2), f the part's force there.
;;   p: 0 the near pairs, 1 the far pairs, 2 the third water. Reads n5, OPUSH5, VB5, V5, the rows.
(func $o_work (param $p i32) (result f64)
  (local $m i32) (local $n i32) (local $c i32) (local $end i32) (local $at i32) (local $push i32) (local $sum f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $push (i32.add (global.get $OPUSH5) (i32.mul (local.get $p) (global.get $SITE_BYTES))))
  (block $done
    (loop $molecule
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $c (i32.mul (local.get $m) (i32.const 72)))
      (local.set $end
        (i32.add (local.get $c) (i32.mul (call $m_nsites (call $m_row (local.get $m))) (i32.const 24))))
      ;; one pass: a word of a site
      (loop $word
        (local.set $at (i32.add (global.get $V5) (local.get $c)))
        (local.set $sum
          (f64.add (local.get $sum)
            (f64.mul (f64.load (i32.add (local.get $push) (local.get $c)))
              (f64.div
                (f64.add (f64.load (i32.add (global.get $VB5) (local.get $c))) (f64.load (local.get $at)))
                (f64.const 2.0)))))
        (local.set $c (i32.add (local.get $c) (i32.const 8)))
        (br_if $word (i32.lt_u (local.get $c) (local.get $end))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $molecule)))
  (local.get $sum))

;; $o_dof() -> i32: the degrees of freedom, the sum over the molecules of 3 nsites - ncons, as m_temp has them.
(func $o_dof (result i32)
  (local $m i32) (local $n i32) (local $row i32) (local $dof i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $done
    (loop $molecule
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $row (call $m_row (local.get $m)))
      (local.set $dof
        (i32.add (local.get $dof)
          (i32.sub (i32.mul (i32.const 3) (call $m_nsites (local.get $row))) (call $m_ncons (local.get $row)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $molecule)))
  (local.get $dof))

;; $o_part(p): the pass with one weight 1.0, part p's, and the forces it leaves into the part's place of OPUSH5. No
;; result.
(func $o_part (param $p i32)
  (call $o_weights (f64.convert_i32_u (i32.eqz (local.get $p)))
    (f64.convert_i32_u (i32.eq (local.get $p) (i32.const 1)))
    (f64.convert_i32_u (i32.eq (local.get $p) (i32.const 2))))
  (i32.store offset=28 (global.get $OW5) (i32.const 1))  ;; split
  (drop (call $m_forces))
  (i32.store offset=28 (global.get $OW5) (i32.const 0))  ;; split
  (call $m_copy (i32.add (global.get $OPUSH5) (i32.mul (local.get $p) (global.get $SITE_BYTES))) (global.get $F5)
    (i32.mul (i32.load offset=640 (global.get $HEAD0)) (i32.const 72))))  ;; n5

;; $o_look() -> i32 (export "o_look"): A LOOK (LOOKS.md B5; referee, part 5). It closes the open look, whose second
;; velocity the one step since has made, and opens the next.
;; Result: the looks closed in the table, 0 where the table begins again; -1 when refused, with code 1, 2, 3 or 5.
;; Writes the head, a row of OTAB5, OPUSH5, and what a pass writes.
;; Must not break: the whole pass after the three parts', which leaves F5 and the potential as they were.
(func $o_look (export "o_look") (result i32)
  (local $code i32) (local $looks i32) (local $row i32) (local $ek f64)
  (local.set $code (call $o_bare))
  (if (local.get $code) (then (return (call $o_refuse (local.get $code)))))
  (if (i32.gt_u (i32.load offset=8 (global.get $OW5)) (i32.const 1)) (then (return (call $o_refuse (i32.const 3)))))
  (local.set $looks (i32.load offset=20 (global.get $OW5)))  ;; looks
  (if (i32.ge_u (local.get $looks) (i32.const 4096)) (then (return (call $o_refuse (i32.const 5)))))
  ;; 1. the open look closes
  (if (i32.load offset=24 (global.get $OW5))  ;; open
    (then
      (if (i64.eq (i64.load offset=672 (global.get $HEAD0))  ;; steps5
            (i64.add (i64.load offset=88 (global.get $OW5)) (i64.const 1)))  ;; at
        (then
          (local.set $row (call $o_row (local.get $looks)))
          (local.set $ek (f64.load offset=920 (global.get $HEAD0)))  ;; ekmean5
          (f64.store offset=0 (local.get $row) (call $o_work (i32.const 0)))
          (f64.store offset=8 (local.get $row) (call $o_work (i32.const 1)))
          (f64.store offset=16 (local.get $row) (call $o_work (i32.const 2)))
          (f64.store offset=24 (local.get $row) (local.get $ek))
          (f64.store offset=32 (local.get $row)
            (f64.div (f64.mul (f64.const 2.0) (local.get $ek))
              (f64.mul (f64.mul (global.get $m_KB) (f64.const 6.0))
                (f64.div (f64.convert_i32_s (call $o_dof)) (f64.const 6.0)))))
          (f64.store offset=40 (local.get $row) (f64.const 0.0))
          (f64.store offset=48 (local.get $row) (f64.const 0.0))
          (f64.store offset=56 (local.get $row) (f64.const 0.0))
          (local.set $looks (i32.add (local.get $looks) (i32.const 1))))
        (else (local.set $looks (i32.const 0))))
      (i32.store offset=20 (global.get $OW5) (local.get $looks))))  ;; looks
  ;; 2. the next opens: the three parts', then the whole
  (call $o_part (i32.const 0))
  (call $o_part (i32.const 1))
  (call $o_part (i32.const 2))
  (call $o_weights (f64.const 1.0) (f64.const 1.0) (f64.const 1.0))
  (drop (call $m_forces))
  (i64.store offset=88 (global.get $OW5) (i64.load offset=672 (global.get $HEAD0)))  ;; at, steps5
  (i32.store offset=24 (global.get $OW5) (i32.const 1))  ;; open
  (local.get $looks))

;; $o_power(p, q) -> f64 (export "o_power"): word p of look q: the powers of the near pairs, the far pairs and the
;; third water, the kinetic energy, the temperature. 0.0 for a p outside 0 to 7 or a look that is not closed.
(func $o_power (export "o_power") (param $p i32) (param $q i32) (result f64)
  (if (i32.or (i32.ge_u (local.get $p) (i32.const 8))
        (i32.ge_u (local.get $q) (i32.load offset=20 (global.get $OW5))))  ;; looks
    (then (return (f64.const 0.0))))
  (f64.load (i32.add (call $o_row (local.get $q)) (i32.shl (local.get $p) (i32.const 3)))))

;; $o_third(p, k) -> f64 (export "o_third"): THE THIRD LOOK of part p at a step of 2 k m_DT, a molecule, kJ/mol: the
;; root of the mean over the table of the square of h (P(q) - 2 P(q + k) + P(q + 2 k)), h = (k m_DT) / 2.
;;   p: 0, 1 or 2. k: the looks between two, 1 or over. Result: 0.0 for another p or k, or where the table holds no
;;   three such looks.
;; Must not break: q rises, d = (first - (2 middle)) + last, and the sum takes d d from 0.0.
(func $o_third (export "o_third") (param $p i32) (param $k i32) (result f64)
  (local $looks i32) (local $count i32) (local $at i32) (local $end i32) (local $far i32) (local $d f64)
  (local $z f64)
  (local.set $looks (i32.load offset=20 (global.get $OW5)))  ;; looks
  (if (i32.or (i32.ge_u (local.get $p) (i32.const 3))
        (i32.ge_u (i32.sub (local.get $k) (i32.const 1)) (i32.const 2048)))
    (then (return (f64.const 0.0))))
  (local.set $count (i32.sub (local.get $looks) (i32.shl (local.get $k) (i32.const 1))))
  (if (i32.le_s (local.get $count) (i32.const 0)) (then (return (f64.const 0.0))))
  (local.set $far (i32.shl (local.get $k) (i32.const 6)))
  (local.set $at (i32.add (global.get $OTAB5) (i32.shl (local.get $p) (i32.const 3))))
  (local.set $end (i32.add (local.get $at) (i32.shl (local.get $count) (i32.const 6))))
  ;; one pass: look q and the two after it
  (loop $look
    (local.set $d
      (f64.add
        (f64.sub (f64.load (local.get $at))
          (f64.mul (f64.const 2.0) (f64.load (i32.add (local.get $at) (local.get $far)))))
        (f64.load (i32.add (local.get $at) (i32.shl (local.get $far) (i32.const 1))))))
    (local.set $z (f64.add (local.get $z) (f64.mul (local.get $d) (local.get $d))))
    (local.set $at (i32.add (local.get $at) (i32.const 64)))
    (br_if $look (i32.lt_u (local.get $at) (local.get $end))))
  (f64.div
    (f64.mul
      (f64.mul (f64.mul (f64.convert_i32_u (local.get $k)) (global.get $m_DT)) (f64.const 0.5))
      (f64.sqrt (f64.div (local.get $z) (f64.convert_i32_u (local.get $count)))))
    (f64.convert_i32_u (i32.load offset=640 (global.get $HEAD0)))))  ;; n5

;; ---------------------------------------------------------------------------------------------
;; the pick (LOOKS.md B6)

;; $o_at(p, x) -> f64: part p's third look at a step of 2.5 x fs (referee, part 7): under 1 the first one's times x;
;; else that of the whole number k under x times the cube of r = x / k, the most a wave's third look grows.
(func $o_at (param $p i32) (param $x f64) (result f64)
  (local $k f64) (local $r f64)
  (if (f64.lt (local.get $x) (f64.const 1.0))
    (then (return (f64.mul (call $o_third (local.get $p) (i32.const 1)) (local.get $x)))))
  (local.set $k (f64.trunc (local.get $x)))
  (local.set $r (f64.div (local.get $x) (local.get $k)))
  (f64.mul (call $o_third (local.get $p) (i32.trunc_f64_s (local.get $k)))
    (f64.mul (f64.mul (local.get $r) (local.get $r)) (local.get $r))))

;; $o_root(a, c, f) -> f64: the root of ((a a) + (c c)) + (f f).
(func $o_root (param $a f64) (param $c f64) (param $f f64) (result f64)
  (f64.sqrt
    (f64.add (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $c) (local.get $c)))
      (f64.mul (local.get $f) (local.get $f)))))

;; $o_pick() -> i32 (export "o_pick"): THE CLOCKS THAT THE TABLE PICKS (LOOKS.md B6; referee, part 7), and the beat
;; set with them.
;; Result: m; -1 when refused, with code 1, 2, 3, 5 or 6, and no beat is set.
;; Writes e, the root of the parts' squares and that of the parts that beat, and what o_beat writes.
(func $o_pick (export "o_pick") (result i32)
  (local $code i32) (local $looks i32) (local $q i32) (local $t f64) (local $e f64) (local $whole f64)
  (local $beats f64) (local $b i32) (local $m i32) (local $j i32) (local $most i32) (local $bf f64) (local $near f64)
  (local $far f64) (local $c f64) (local $all f64) (local $beat f64)
  (local.set $code (call $o_bare))
  (if (local.get $code) (then (return (call $o_refuse (local.get $code)))))
  (if (i32.gt_u (i32.load offset=8 (global.get $OW5)) (i32.const 1)) (then (return (call $o_refuse (i32.const 3)))))
  (local.set $looks (i32.load offset=20 (global.get $OW5)))  ;; looks
  (if (i32.or (i32.lt_u (local.get $looks) (i32.const 400))
        (f64.ne (global.get $m_DT) (f64.const 0x1.47ae147ae147bp-10)))
    (then (return (call $o_refuse (i32.const 5)))))
  ;; the bars, at the table's mean temperature. One pass: look q
  (loop $warm
    (local.set $t (f64.add (local.get $t) (f64.load offset=32 (call $o_row (local.get $q)))))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br_if $warm (i32.lt_u (local.get $q) (local.get $looks))))
  (local.set $t (f64.div (local.get $t) (f64.convert_i32_u (local.get $looks))))
  (local.set $e
    (f64.div (f64.mul (global.get $m_KB) (local.get $t))
      (f64.sqrt (f64.convert_i32_u (i32.load offset=640 (global.get $HEAD0))))))  ;; n5
  (local.set $whole (f64.div (local.get $e) (f64.const 6.0)))
  (local.set $beats (f64.div (local.get $e) (f64.const 16.0)))
  ;; the beat, in 2.5 fs: doubled while the far pairs' look at the doubled one is under the beat's bar
  (local.set $b (i32.const 1))
  (block $long
    (loop $double
      (br_if $long (i32.ge_u (local.get $b) (i32.const 8)))
      (br_if $long
        (i32.eqz
          (f64.lt (call $o_at (i32.const 1) (f64.convert_i32_u (i32.shl (local.get $b) (i32.const 1))))
            (local.get $beats))))
      (local.set $b (i32.shl (local.get $b) (i32.const 1)))
      (br $double)))
  ;; the steps: the fewest that stand, and where none does the beat is halved. A beat of 20 fs has two at the least,
  ;; for o_beat takes no step over 10 fs
  (block $stands
    (loop $halve
      (local.set $bf (f64.convert_i32_u (local.get $b)))
      (local.set $far (call $o_at (i32.const 1) (local.get $bf)))
      (local.set $most (select (i32.const 4) (i32.const 8) (i32.eq (local.get $b) (i32.const 1))))
      (local.set $m (select (i32.const 2) (i32.const 1) (i32.eq (local.get $b) (i32.const 8))))
      (loop $steps
        (local.set $c (f64.div (local.get $bf) (f64.convert_i32_u (local.get $m))))
        (local.set $near (call $o_at (i32.const 0) (local.get $c)))
        (br_if $stands
          (f64.lt (call $o_root (local.get $near) (call $o_at (i32.const 2) (local.get $c)) (local.get $far))
            (local.get $whole)))
        (local.set $m (i32.add (local.get $m) (i32.const 1)))
        (br_if $steps (i32.le_u (local.get $m) (local.get $most))))
      (local.set $b (i32.shr_u (local.get $b) (i32.const 1)))
      (br_if $halve (local.get $b)))
    (return (call $o_refuse (i32.const 6))))
  ;; the third water's looks: the fewest that divide the steps and stand. At j = m it stands
  (local.set $j (i32.const 1))
  (block $chosen
    (loop $looked
      (if (i32.eqz (i32.rem_u (local.get $m) (local.get $j)))
        (then
          (local.set $c
            (call $o_at (i32.const 2) (f64.div (local.get $bf) (f64.convert_i32_u (local.get $j)))))
          (local.set $all (call $o_root (local.get $near) (local.get $c) (local.get $far)))
          (if (f64.lt (local.get $all) (local.get $whole))
            (then
              (local.set $beat (call $o_root (f64.const 0.0) (local.get $c) (local.get $far)))
              (br_if $chosen
                (i32.and (i32.lt_u (local.get $j) (local.get $m)) (f64.lt (local.get $beat) (local.get $beats))))))))
      (br_if $chosen (i32.ge_u (local.get $j) (local.get $m)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $looked)))
  (if (i32.eq (local.get $j) (local.get $m))
    (then (local.set $beat (select (f64.const 0.0) (local.get $far) (i32.eq (local.get $m) (i32.const 1))))))
  (call $o_clock
    (f64.div (f64.mul (local.get $bf) (f64.const 0x1.47ae147ae147bp-9)) (f64.convert_i32_u (local.get $m)))
    (local.get $m) (local.get $j))
  (f64.store offset=96 (global.get $OW5) (local.get $e))  ;; e
  (f64.store offset=104 (global.get $OW5) (local.get $all))  ;; the parts'
  (f64.store offset=112 (global.get $OW5) (local.get $beat))  ;; those that beat
  (local.get $m))

;; $o_why() -> i32 (export "o_why"): the code of the last refused call of this tier, 0 before one.
(func $o_why (export "o_why") (result i32) (i32.load offset=4 (global.get $OW5)))  ;; why

;; $o_refusals() -> i32 (export "o_refusals"): the refused calls since the module began.
(func $o_refusals (export "o_refusals") (result i32) (i32.load offset=0 (global.get $OW5)))  ;; refusals
