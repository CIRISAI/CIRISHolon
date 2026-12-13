;; =====================================================================================================
;; 30_meet.wat -- tier LADDER, the meeting: two things share one read.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Two things on a short line of 16 cells, the thing and its partner. Each holds an arrow of three
;;   numbers, and the two hold nine numbers between them. Each frame they step toward each other; once
;;   side by side, one read is shared by both. The read keeps what each holds along its line and turns
;;   what each holds across it into what they hold together. A partner may stay, or be let go and
;;   replaced by a fresh one; then the thing is pumped back part of the way to how it began.
;;
;; WHY IT EXISTS.
;;   The ladder's scene "one read shared" is drawn from it. The gates read that the pair's whole is kept
;;   and the line is kept (G-L6), the sense of the turn (G-L6b), the step against a 4 by 4 matrix in the
;;   referee (G-L6c), that the own turns keep a product (G-L6d), and letting go (G-L6e).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung "one read shared" (docs/ladder/). Straight line step 7 (things last when their upkeep is paid)
;;   and step 9 (charge is where in the beat a thing is read).
;;
;; LEAN.
;;   Meeting.lean: each side keeps what it holds along the line exactly; the pair's whole is kept; from
;;   two things that hold nothing between them, each side's part across the line shrinks by c^2 + s^2 w^2
;;   with w what the other side holds along it; the step with the other sign undoes it; let the partner
;;   go and the fading stays. $ld_meet_frame computes that step.
;;
;; SPEC.    engine/kernel/SPEC_LADDER.md section 4 (ld_meet_init, ld_meet_set, one frame steps 1 to 4).
;; REFEREE. engine/crates/holon-kernel-ref/src/ladder.rs, `Ladder::ld_meet_init`, `Ladder::ld_meet_set`,
;;          `Ladder::meet_frame`. Bit for bit.
;;
;; MEMORY IT OWNS.
;;   $PAIR, 24 x f64 (00_memory.wat): aT at slot 0, aP at 3, C at 6 (C[3 i + j] at 6 + 3 i + j), aT0 at
;;   15, aP0 at 18, GONE at 21; slot k sits at byte 8 k.
;;   Header: scene @4, t @8, mark_count @16, met @72, kept @76, c2 @80, s2 @88, cT @96, sT @104, cP @112,
;;   sP @120, pump @128, xT @136, xP @140, meetings @144, gone_age @148.
;;
;; CALLS.     10_style.wat: $ld_first_init.
;; CALLED BY. 50_marks.wat: $ld_meet_frame (from ld_frame).
;; EXPORTS.   "ld_meet_init", "ld_meet_set".
;; CERTIFIED. engine/kernel/LADDER_RESULTS.md; pins_ladder.sha256; gate_ladder.mjs G-L1, G-L6 to G-L6e;
;;            plants_ladder.mjs P-L4, P-L7, P-L10.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every pair of numbers a turn or the read changes is computed from its OLD two values, held in
;;   locals; each new value is two multiplies then one add or subtract, left operand first. In step 1 the
;;   pump comes before the fresh partner's numbers, so the nine are the new thing with the fresh partner.
;;
;; CONSTANTS.
;;   4 and 11, the cells the thing and the partner start on; 7, the cell the thing stops on; 16 cells.
;;   Byte offsets in PAIR: 0, 8, 16 the thing's x, y, z; 24, 32, 40 the partner's; 48 + 8 k the nine;
;;   120, 144, 168 the first vectors and the partner that left.
;; =====================================================================================================

;; $ld_pair(k) -> i32: the byte address of PAIR slot k.
(func $ld_pair (param $k i32) (result i32)
  (i32.add (global.get $PAIR) (i32.shl (local.get $k) (i32.const 3))))

;; $ld_products: the nine numbers the two hold between them, set to the thing's axis i times the
;; partner's axis j (SPEC_LADDER 4, ld_meet_init and step 1). Reads aT, aP. Writes C.
(func $ld_products
  (local $i i32) (local $j i32)
  (block $idone
    (loop $iagain
      (br_if $idone (i32.ge_s (local.get $i) (i32.const 3)))
      (local.set $j (i32.const 0))
      (block $jdone
        (loop $jagain
          (br_if $jdone (i32.ge_s (local.get $j) (i32.const 3)))
          (f64.store
            (call $ld_pair (i32.add (i32.const 6) (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j))))
            (f64.mul
              (f64.load (call $ld_pair (local.get $i)))
              (f64.load (call $ld_pair (i32.add (i32.const 3) (local.get $j))))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jagain)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $iagain))))

;; ld_meet_init(tx, ty, tz, px, py, pz) (export): two things placed (SPEC_LADDER 4, ld_meet_init;
;; referee `Ladder::ld_meet_init`).
;;   tx, ty, tz: the thing's arrow. px, py, pz: the partner's. Axis z is the read's line.
;; Writes PAIR (aT, aP, C, aT0, aP0, GONE) and header xT, xP, t, meetings, met, gone_age, scene,
;; mark_count. It does not touch kept, c2, s2, cT, sT, cP, sP or pump.
(func $ld_meet_init (export "ld_meet_init")
      (param $tx f64) (param $ty f64) (param $tz f64) (param $px f64) (param $py f64) (param $pz f64)
  (call $ld_first_init)
  (f64.store offset=0   (global.get $PAIR) (local.get $tx))
  (f64.store offset=8   (global.get $PAIR) (local.get $ty))
  (f64.store offset=16  (global.get $PAIR) (local.get $tz))
  (f64.store offset=120 (global.get $PAIR) (local.get $tx))
  (f64.store offset=128 (global.get $PAIR) (local.get $ty))
  (f64.store offset=136 (global.get $PAIR) (local.get $tz))
  (f64.store offset=24  (global.get $PAIR) (local.get $px))
  (f64.store offset=32  (global.get $PAIR) (local.get $py))
  (f64.store offset=40  (global.get $PAIR) (local.get $pz))
  (f64.store offset=144 (global.get $PAIR) (local.get $px))
  (f64.store offset=152 (global.get $PAIR) (local.get $py))
  (f64.store offset=160 (global.get $PAIR) (local.get $pz))
  (call $ld_products)
  (f64.store offset=168 (global.get $PAIR) (f64.const 0.0))
  (f64.store offset=176 (global.get $PAIR) (f64.const 0.0))
  (f64.store offset=184 (global.get $PAIR) (f64.const 0.0))
  (i32.store offset=136 (global.get $HEADL) (i32.const 4))     ;; xT
  (i32.store offset=140 (global.get $HEADL) (i32.const 11))    ;; xP
  (i64.store offset=8   (global.get $HEADL) (i64.const 0))     ;; t
  (i32.store offset=144 (global.get $HEADL) (i32.const 0))     ;; meetings
  (i32.store offset=72  (global.get $HEADL) (i32.const 0))     ;; met
  (i32.store offset=148 (global.get $HEADL) (i32.const -1))    ;; gone_age
  (i32.store offset=4   (global.get $HEADL) (i32.const 1))     ;; scene
  (i32.store offset=16  (global.get $HEADL) (i32.const 0)))    ;; mark_count

;; ld_meet_set(c2, s2, cT, sT, cP, sP, pump, kept) (export): the read's cos and sin of twice its angle,
;; the thing's and the partner's own turn each frame, the upkeep 0 to 1, and whether the partner stays
;; (SPEC_LADDER 4; referee `Ladder::ld_meet_set`). No own turn is cT = cP = 1, sT = sP = 0.
;; Writes header c2 @80, s2 @88, cT @96, sT @104, cP @112, sP @120, pump @128, kept @76.
(func $ld_meet_set (export "ld_meet_set")
      (param $c2 f64) (param $s2 f64) (param $cT f64) (param $sT f64) (param $cP f64) (param $sP f64)
      (param $pump f64) (param $kept i32)
  (f64.store offset=80  (global.get $HEADL) (local.get $c2))     ;; c2
  (f64.store offset=88  (global.get $HEADL) (local.get $s2))     ;; s2
  (f64.store offset=96  (global.get $HEADL) (local.get $cT))     ;; cT
  (f64.store offset=104 (global.get $HEADL) (local.get $sT))     ;; sT
  (f64.store offset=112 (global.get $HEADL) (local.get $cP))     ;; cP
  (f64.store offset=120 (global.get $HEADL) (local.get $sP))     ;; sP
  (f64.store offset=128 (global.get $HEADL) (local.get $pump))   ;; pump
  (i32.store offset=76  (global.get $HEADL) (local.get $kept)))  ;; kept

;; $ld_turn2(pa, pb, c, s): one turn of a pair of PAIR numbers held at byte addresses pa and pb, from
;; their OLD values x and y: x' = c x - s y, y' = s x + c y (SPEC_LADDER 4, step 2's own turns).
(func $ld_turn2 (param $pa i32) (param $pb i32) (param $c f64) (param $s f64)
  (local $x f64) (local $y f64)
  (local.set $x (f64.load (local.get $pa)))
  (local.set $y (f64.load (local.get $pb)))
  (f64.store (local.get $pa) (f64.sub (f64.mul (local.get $c) (local.get $x)) (f64.mul (local.get $s) (local.get $y))))
  (f64.store (local.get $pb) (f64.add (f64.mul (local.get $s) (local.get $x)) (f64.mul (local.get $c) (local.get $y)))))

;; $ld_meet_pump: the thing pumped back toward its first arrow, each axis by pump times the gap
;; (SPEC_LADDER 4, step 1). One subtract, one multiply, one add per axis. Reads pump @128, aT, aT0.
;; Writes aT.
(func $ld_meet_pump
  (local $pump f64) (local $k i32) (local $p i32) (local $at f64)
  (local.set $pump (f64.load offset=128 (global.get $HEADL)))   ;; pump
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $k) (i32.const 3)))
      (local.set $p (call $ld_pair (local.get $k)))
      (local.set $at (f64.load offset=0 (local.get $p)))
      (f64.store offset=0 (local.get $p)
        (f64.add (local.get $at)
          (f64.mul (local.get $pump) (f64.sub (f64.load offset=120 (local.get $p)) (local.get $at)))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $again))))

;; $ld_meet_fresh: a fresh partner, its first arrow, the nine numbers from the thing as it now is, at
;; cell 11 (SPEC_LADDER 4, step 1). Reads aP0, aT. Writes aP, C, xP @140.
(func $ld_meet_fresh
  (f64.store offset=24 (global.get $PAIR) (f64.load offset=144 (global.get $PAIR)))
  (f64.store offset=32 (global.get $PAIR) (f64.load offset=152 (global.get $PAIR)))
  (f64.store offset=40 (global.get $PAIR) (f64.load offset=160 (global.get $PAIR)))
  (call $ld_products)
  (i32.store offset=140 (global.get $HEADL) (i32.const 11)))   ;; xP

;; $ld_meet_frame: one frame of the meeting (SPEC_LADDER 4, steps 1 to 4; referee `Ladder::meet_frame`).
;; Reads and writes PAIR and the MEET header fields; writes t @8.
;; Must not break: step 1 pumps before the fresh partner; every turned pair from its OLD values.
(func $ld_meet_frame
  (local $ga i32) (local $xT i32) (local $xP i32) (local $j i32)
  (local $cT f64) (local $sT f64) (local $cP f64) (local $sP f64) (local $c2 f64) (local $s2 f64)
  (local $u f64) (local $v f64)
  ;; 1. a partner that left is replaced
  (local.set $ga (i32.load offset=148 (global.get $HEADL)))   ;; gone_age
  (if (i32.ge_s (local.get $ga) (i32.const 0))
    (then (i32.store offset=148 (global.get $HEADL) (i32.add (local.get $ga) (i32.const 1)))))
  (if (i32.and (i32.eqz (i32.load offset=76 (global.get $HEADL)))            ;; kept
               (i32.eq (i32.load offset=72 (global.get $HEADL)) (i32.const 1)))   ;; met
    (then
      ;; the partner that left keeps the arrow it went with
      (f64.store offset=168 (global.get $PAIR) (f64.load offset=24 (global.get $PAIR)))
      (f64.store offset=176 (global.get $PAIR) (f64.load offset=32 (global.get $PAIR)))
      (f64.store offset=184 (global.get $PAIR) (f64.load offset=40 (global.get $PAIR)))
      (i32.store offset=148 (global.get $HEADL) (i32.const 0))   ;; gone_age
      (call $ld_meet_pump)
      (call $ld_meet_fresh)))
  ;; 2. THE TRAVEL: the thing steps right until cell 7, the partner left until it stands beside it
  (local.set $xT (i32.load offset=136 (global.get $HEADL)))   ;; xT
  (if (i32.lt_s (local.get $xT) (i32.const 7))
    (then
      (local.set $xT (i32.add (local.get $xT) (i32.const 1)))
      (i32.store offset=136 (global.get $HEADL) (local.get $xT))))   ;; xT
  (local.set $xP (i32.load offset=140 (global.get $HEADL)))   ;; xP
  (if (i32.gt_s (i32.sub (local.get $xP) (local.get $xT)) (i32.const 1))
    (then
      (local.set $xP (i32.sub (local.get $xP) (i32.const 1)))
      (i32.store offset=140 (global.get $HEADL) (local.get $xP))))   ;; xP
  ;;    THE TURN of each thing about the line: the thing's x and y, then the nine numbers' rows x and y
  ;;    for each partner axis; then the partner's x and y, then the nine numbers' columns x and y for each
  ;;    thing axis
  (local.set $cT (f64.load offset=96 (global.get $HEADL)))    ;; cT
  (local.set $sT (f64.load offset=104 (global.get $HEADL)))   ;; sT
  (local.set $cP (f64.load offset=112 (global.get $HEADL)))   ;; cP
  (local.set $sP (f64.load offset=120 (global.get $HEADL)))   ;; sP
  (call $ld_turn2 (call $ld_pair (i32.const 0)) (call $ld_pair (i32.const 1)) (local.get $cT) (local.get $sT))
  (local.set $j (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $j) (i32.const 3)))
      (call $ld_turn2
        (call $ld_pair (i32.add (i32.const 6) (local.get $j)))
        (call $ld_pair (i32.add (i32.const 9) (local.get $j)))
        (local.get $cT) (local.get $sT))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again)))
  (call $ld_turn2 (call $ld_pair (i32.const 3)) (call $ld_pair (i32.const 4)) (local.get $cP) (local.get $sP))
  (local.set $j (i32.const 0))
  (block $done2
    (loop $again2
      (br_if $done2 (i32.ge_s (local.get $j) (i32.const 3)))
      (call $ld_turn2
        (call $ld_pair (i32.add (i32.const 6) (i32.mul (local.get $j) (i32.const 3))))
        (call $ld_pair (i32.add (i32.const 7) (i32.mul (local.get $j) (i32.const 3))))
        (local.get $cP) (local.get $sP))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again2)))
  ;; 3. THE READ, shared, when the two stand side by side
  (i32.store offset=72 (global.get $HEADL) (i32.const 0))   ;; met
  (if (i32.eq (i32.sub (local.get $xP) (local.get $xT)) (i32.const 1))
    (then
      (i32.store offset=72 (global.get $HEADL) (i32.const 1))   ;; met
      (i32.store offset=144 (global.get $HEADL)                 ;; meetings
        (i32.add (i32.load offset=144 (global.get $HEADL)) (i32.const 1)))
      (local.set $c2 (f64.load offset=80 (global.get $HEADL)))   ;; c2
      (local.set $s2 (f64.load offset=88 (global.get $HEADL)))   ;; s2
      ;; the thing's x with the nine's slot 5 (the thing's y, the partner's z)
      (local.set $u (f64.load offset=0 (global.get $PAIR)))
      (local.set $v (f64.load offset=88 (global.get $PAIR)))
      (f64.store offset=0 (global.get $PAIR)
        (f64.sub (f64.mul (local.get $c2) (local.get $u)) (f64.mul (local.get $s2) (local.get $v))))
      (f64.store offset=88 (global.get $PAIR)
        (f64.add (f64.mul (local.get $s2) (local.get $u)) (f64.mul (local.get $c2) (local.get $v))))
      ;; the thing's y with the nine's slot 2 (the thing's x, the partner's z)
      (local.set $u (f64.load offset=8 (global.get $PAIR)))
      (local.set $v (f64.load offset=64 (global.get $PAIR)))
      (f64.store offset=8 (global.get $PAIR)
        (f64.add (f64.mul (local.get $c2) (local.get $u)) (f64.mul (local.get $s2) (local.get $v))))
      (f64.store offset=64 (global.get $PAIR)
        (f64.sub (f64.mul (local.get $c2) (local.get $v)) (f64.mul (local.get $s2) (local.get $u))))
      ;; the partner's x with the nine's slot 7 (the thing's z, the partner's y)
      (local.set $u (f64.load offset=24 (global.get $PAIR)))
      (local.set $v (f64.load offset=104 (global.get $PAIR)))
      (f64.store offset=24 (global.get $PAIR)
        (f64.sub (f64.mul (local.get $c2) (local.get $u)) (f64.mul (local.get $s2) (local.get $v))))
      (f64.store offset=104 (global.get $PAIR)
        (f64.add (f64.mul (local.get $s2) (local.get $u)) (f64.mul (local.get $c2) (local.get $v))))
      ;; the partner's y with the nine's slot 6 (the thing's z, the partner's x)
      (local.set $u (f64.load offset=32 (global.get $PAIR)))
      (local.set $v (f64.load offset=96 (global.get $PAIR)))
      (f64.store offset=32 (global.get $PAIR)
        (f64.add (f64.mul (local.get $c2) (local.get $u)) (f64.mul (local.get $s2) (local.get $v))))
      (f64.store offset=96 (global.get $PAIR)
        (f64.sub (f64.mul (local.get $c2) (local.get $v)) (f64.mul (local.get $s2) (local.get $u))))))
  ;; 4. one frame more
  (i64.store offset=8 (global.get $HEADL)   ;; t
    (i64.add (i64.load offset=8 (global.get $HEADL)) (i64.const 1))))
