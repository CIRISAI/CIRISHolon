;; =====================================================================================================
;; 20_walk.wat -- tier LADDER, the walk on copies: read, then travel by one or three cells.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A line of 600 or 601 cells. Every cell holds two arrows: one that moves right and one that moves
;;   left. Each frame has a read and a travel. The read sits on one class of cells (every cell, or every
;;   third cell) and mixes the cell's two arrows, turning part of each into the other. The travel moves
;;   every arrow one cell, or three cells, its own way. A hop of three keeps a cell's class, so the line
;;   carries three copies of the walk side by side, and a read on one class turns only that copy.
;;
;; WHY IT EXISTS.
;;   The ladder's scenes "what a read does", "what mass is" and "the three copies" are drawn from it.
;;   With a hop of one and the read on every cell it is the base kernel's law bit for bit (G-L2). Each
;;   class is a copy of the walk (G-L4); a thing spread over the three classes gives the read a third of
;;   it (G-L5); the count is kept (G-L3).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rungs "what a read does", "what mass is", "the three copies" (docs/ladder/). Straight line step 1
;;   (one cell per frame), step 4 (the two orders of a frame), step 6 (three copies, one heavy).
;;
;; LEAN.
;;   ForcedThree.lean, `step_three_keeps_class`: a hop of three keeps a site's class; computed by the
;;   travel here. `step_three_is_the_walk_on_a_class` and `three_copies`: each class carries an exact
;;   copy of the walk; read by G-L4. OneClass.lean, `plane_in_one_class`: the read on one class; the read
;;   here. ThirdShare.lean, `copy_holds_third` and `thirds_make_whole`: the start of a spread form and
;;   ld_share in 40_totals.wat.
;;
;; SPEC.    engine/kernel/SPEC_LADDER.md section 3 (ld_walk_init, one frame: the read and the travel).
;; REFEREE. engine/crates/holon-kernel-ref/src/ladder.rs, `Ladder::ld_walk_init`, `Ladder::walk_read`,
;;          `Ladder::walk_travel`, `Ladder::walk_frame`. Bit for bit.
;;
;; MEMORY IT OWNS.
;;   $CELLS, $SCRATCH (601 x 32 bytes each) and $FLASH (601 x 8 bytes), 00_memory.wat.
;;   Header: scene @4, t @8, mark_count @16, hop @24, period @28, cls @32, n @36, order @40, start @44,
;;   a @48, b @56, lanes @64, turned @152.
;;
;; CALLS.     10_style.wat: $ld_first_init, $ld_set_a.
;; CALLED BY. 50_marks.wat: $ld_walk_frame (from ld_frame).
;; EXPORTS.   "ld_walk_init".
;; CERTIFIED. engine/kernel/LADDER_RESULTS.md; pins_ladder.sha256; gate_ladder.mjs G-L1 to G-L5, G-L7;
;;            plants_ladder.mjs P-L1, P-L2, P-L3, P-L8.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The read takes every new value from the OLD four values of the cell, held in locals; each new value
;;   is two multiplies then one add or subtract, left operand first. What the read turned is taken from
;;   the OLD values: each of the four is b times the old value, squared, the four summed left to right.
;;   The travel moves bits and does no arithmetic. Sums over cells run from cell 0 upward from plus zero.
;;
;; CONSTANTS.
;;   32, the bytes of one cell; 8, of one FLASH slot. 9600 = 300 x 32, the byte offset of cell 300; 9624
;;   = 9600 + 24, its l_im. 4808 = 601 x 8, FLASH's bytes; 19232 = 601 x 32, a cell region's bytes.
;;   -0.5, the cosine of a third of a turn.
;; =====================================================================================================

;; $ld_zero(base, bytes): zero `bytes` bytes from `base`, eight at a time (SPEC_LADDER 3, init step 2
;; and the travel's first line). `bytes` is a multiple of 8.
(func $ld_zero (param $base i32) (param $bytes i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $base) (local.get $bytes)))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $base) (local.get $end)))
      (i64.store (local.get $base) (i64.const 0))
      (local.set $base (i32.add (local.get $base) (i32.const 8)))
      (br $again))))

;; $ld_cell(i) -> i32: the byte address of cell i in CELLS.
(func $ld_cell (param $i i32) (result i32)
  (i32.add (global.get $CELLS) (i32.shl (local.get $i) (i32.const 5))))

;; ld_walk_init(hop, period, cls, n, order, start, a) (export): start the walk (SPEC_LADDER 3,
;; ld_walk_init steps 1 to 3; referee `Ladder::ld_walk_init`).
;;   hop: 1 or 3 cells a frame. period: 1 (the read on every cell) or 3 (on one class). cls: the read's
;;   class, 0 to period - 1. n: 600 or 601 cells in use. order: 0 read then travel, 1 travel then read.
;;   start: 0 to 6, the thing the walk begins with. a: the read's cos, clamped to 0 to 1.
;; Writes the header fields named above, CELLS, SCRATCH and FLASH whole. The host passes legal values.
(func $ld_walk_init (export "ld_walk_init")
      (param $hop i32) (param $period i32) (param $cls i32) (param $n i32) (param $order i32)
      (param $start i32) (param $a f64)
  (local $i i32) (local $m i32) (local $e i32) (local $p i32)
  ;; 1. the first init; the fields as given; a clamped and b
  (call $ld_first_init)
  (i32.store offset=24 (global.get $HEADL) (local.get $hop))      ;; hop
  (i32.store offset=28 (global.get $HEADL) (local.get $period))   ;; period
  (i32.store offset=32 (global.get $HEADL) (local.get $cls))      ;; cls
  (i32.store offset=36 (global.get $HEADL) (local.get $n))        ;; n
  (i32.store offset=40 (global.get $HEADL) (local.get $order))    ;; order
  (i32.store offset=44 (global.get $HEADL) (local.get $start))    ;; start
  (call $ld_set_a (local.get $a))
  ;; 2. zero the whole of CELLS, SCRATCH and FLASH (601 cells each); the counters
  (call $ld_zero (global.get $CELLS) (i32.const 19232))
  (call $ld_zero (global.get $SCRATCH) (i32.const 19232))
  (call $ld_zero (global.get $FLASH) (i32.const 4808))
  (i64.store offset=8 (global.get $HEADL) (i64.const 0))       ;; t
  (i32.store offset=4 (global.get $HEADL) (i32.const 2))       ;; scene
  (i32.store offset=16 (global.get $HEADL) (i32.const 0))      ;; mark_count
  (f64.store offset=152 (global.get $HEADL) (f64.const 0.0))   ;; turned
  (f64.store offset=64 (global.get $HEADL) (f64.const 0.0))    ;; lanes
  ;; 3. the start
  ;;    0, the base kernel's: cell 300 holds a right-mover and a left-mover, each one over root two.
  (if (i32.eq (local.get $start) (i32.const 0))
    (then
      (f64.store offset=9600 (global.get $CELLS) (global.get $H))
      (f64.store offset=9624 (global.get $CELLS) (global.get $H))))
  ;;    1, one pulse: a whole right-mover in cell I0.
  (if (i32.eq (local.get $start) (i32.const 1))
    (then (f64.store (call $ld_cell (global.get $I0)) (f64.const 1.0))))
  ;;    2, three copies: a third of a thing (one over root three) in each of three neighbouring cells,
  ;;    one in each class.
  (if (i32.eq (local.get $start) (i32.const 2))
    (then
      (f64.store (call $ld_cell (global.get $I0)) (global.get $C3))
      (f64.store (call $ld_cell (i32.add (global.get $I0) (i32.const 1))) (global.get $C3))
      (f64.store (call $ld_cell (i32.add (global.get $I0) (i32.const 2))) (global.get $C3))))
  ;;    3, 4, 5, a thing spread over the three classes in form m = start - 3: 48 cells from I0, each
  ;;    holding one over root 48 times a phase that turns by m thirds of a turn from cell to cell.
  (if (i32.and (i32.ge_s (local.get $start) (i32.const 3)) (i32.le_s (local.get $start) (i32.const 5)))
    (then
      (local.set $m (i32.sub (local.get $start) (i32.const 3)))
      (local.set $i (global.get $I0))
      (block $done
        (loop $again
          (br_if $done (i32.ge_s (local.get $i) (i32.add (global.get $I0) (global.get $W))))
          (local.set $e (i32.rem_s (i32.mul (local.get $m) (i32.sub (local.get $i) (global.get $I0))) (i32.const 3)))
          (local.set $p (call $ld_cell (local.get $i)))
          (if (i32.eqz (local.get $e))
            (then (f64.store offset=0 (local.get $p) (global.get $A48)))
            (else
              (f64.store offset=0 (local.get $p) (f64.mul (global.get $A48) (f64.const -0.5)))
              (if (i32.eq (local.get $e) (i32.const 1))
                (then (f64.store offset=8 (local.get $p) (f64.mul (global.get $A48) (global.get $S32))))
                (else (f64.store offset=8 (local.get $p) (f64.mul (global.get $A48) (global.get $NS32)))))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $again)))))
  ;;    6, one copy alone: a third of a thing in cell I0.
  (if (i32.eq (local.get $start) (i32.const 6))
    (then (f64.store (call $ld_cell (global.get $I0)) (global.get $C3)))))

;; $ld_read: THE READ, on the cells of class cls (SPEC_LADDER 3, Read; referee `Ladder::walk_read`).
;; Every cell's FLASH is cleared; a cell whose index taken mod period is cls has its two arrows mixed,
;; and what the read turned there is written to FLASH and added to turned.
;; Reads a @48, b @56, n @36, period @28, cls @32, CELLS. Writes CELLS, FLASH, turned @152.
;; Must not break: the new values and what turned come from the OLD values held in locals.
(func $ld_read
  (local $a f64) (local $b f64) (local $n i32) (local $period i32) (local $cls i32)
  (local $i i32) (local $p i32) (local $fp i32)
  (local $rre f64) (local $rim f64) (local $lre f64) (local $lim f64)
  (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $x3 f64) (local $f f64) (local $turned f64)
  (local.set $a (f64.load offset=48 (global.get $HEADL)))       ;; a
  (local.set $b (f64.load offset=56 (global.get $HEADL)))       ;; b
  (local.set $n (i32.load offset=36 (global.get $HEADL)))       ;; n
  (local.set $period (i32.load offset=28 (global.get $HEADL)))  ;; period
  (local.set $cls (i32.load offset=32 (global.get $HEADL)))     ;; cls
  (local.set $turned (f64.const 0.0))
  ;; one pass per cell, from cell 0 to cell n - 1
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $p (call $ld_cell (local.get $i)))
      (local.set $fp (i32.add (global.get $FLASH) (i32.shl (local.get $i) (i32.const 3))))
      (f64.store (local.get $fp) (f64.const 0.0))
      (if (i32.eq (i32.rem_s (local.get $i) (local.get $period)) (local.get $cls))
        (then
          (local.set $rre (f64.load offset=0 (local.get $p)))
          (local.set $rim (f64.load offset=8 (local.get $p)))
          (local.set $lre (f64.load offset=16 (local.get $p)))
          (local.set $lim (f64.load offset=24 (local.get $p)))
          ;; THE TURN: the right-mover keeps a and takes b of the left; the left-mover takes b of the
          ;; right and keeps minus a of itself. Real and imaginary parts alike.
          (f64.store offset=0 (local.get $p)
            (f64.add (f64.mul (local.get $a) (local.get $rre)) (f64.mul (local.get $b) (local.get $lre))))
          (f64.store offset=8 (local.get $p)
            (f64.add (f64.mul (local.get $a) (local.get $rim)) (f64.mul (local.get $b) (local.get $lim))))
          (f64.store offset=16 (local.get $p)
            (f64.sub (f64.mul (local.get $b) (local.get $rre)) (f64.mul (local.get $a) (local.get $lre))))
          (f64.store offset=24 (local.get $p)
            (f64.sub (f64.mul (local.get $b) (local.get $rim)) (f64.mul (local.get $a) (local.get $lim))))
          ;; what turned, from each direction into the other: b times each OLD part, squared, the four
          ;; summed in the order right real, right imaginary, left real, left imaginary
          (local.set $x0 (f64.mul (local.get $b) (local.get $rre)))
          (local.set $x1 (f64.mul (local.get $b) (local.get $rim)))
          (local.set $x2 (f64.mul (local.get $b) (local.get $lre)))
          (local.set $x3 (f64.mul (local.get $b) (local.get $lim)))
          (local.set $f
            (f64.add
              (f64.add
                (f64.add (f64.mul (local.get $x0) (local.get $x0)) (f64.mul (local.get $x1) (local.get $x1)))
                (f64.mul (local.get $x2) (local.get $x2)))
              (f64.mul (local.get $x3) (local.get $x3))))
          (f64.store (local.get $fp) (local.get $f))
          (local.set $turned (f64.add (local.get $turned) (local.get $f)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (f64.store offset=152 (global.get $HEADL) (local.get $turned)))   ;; turned

;; $ld_travel: THE TRAVEL, by hop cells (SPEC_LADDER 3, Travel; referee `Ladder::walk_travel`).
;; Every right-mover moves hop cells right and every left-mover hop cells left, into a cleared SCRATCH;
;; what leaves either end is dropped; SCRATCH is copied back to CELLS over n cells.
;; Reads n @36, hop @24, CELLS. Writes SCRATCH and CELLS. Bits move as i64; no arithmetic.
(func $ld_travel
  (local $n i32) (local $hop i32) (local $i i32) (local $p i32) (local $q i32) (local $end i32)
  (local.set $n (i32.load offset=36 (global.get $HEADL)))     ;; n
  (local.set $hop (i32.load offset=24 (global.get $HEADL)))   ;; hop
  (call $ld_zero (global.get $SCRATCH) (i32.shl (local.get $n) (i32.const 5)))
  ;; one pass per cell, from cell 0 to cell n - 1
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $p (call $ld_cell (local.get $i)))
      ;; the right-mover to cell i + hop, if that cell is on the line
      (if (i32.lt_s (i32.add (local.get $i) (local.get $hop)) (local.get $n))
        (then
          (local.set $q (i32.add (global.get $SCRATCH) (i32.shl (i32.add (local.get $i) (local.get $hop)) (i32.const 5))))
          (i64.store offset=0 (local.get $q) (i64.load offset=0 (local.get $p)))
          (i64.store offset=8 (local.get $q) (i64.load offset=8 (local.get $p)))))
      ;; the left-mover to cell i - hop, if that cell is on the line
      (if (i32.ge_s (i32.sub (local.get $i) (local.get $hop)) (i32.const 0))
        (then
          (local.set $q (i32.add (global.get $SCRATCH) (i32.shl (i32.sub (local.get $i) (local.get $hop)) (i32.const 5))))
          (i64.store offset=16 (local.get $q) (i64.load offset=16 (local.get $p)))
          (i64.store offset=24 (local.get $q) (i64.load offset=24 (local.get $p)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  ;; SCRATCH back to CELLS, n cells, eight bytes at a time
  (local.set $p (global.get $CELLS))
  (local.set $q (global.get $SCRATCH))
  (local.set $end (i32.add (global.get $SCRATCH) (i32.shl (local.get $n) (i32.const 5))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $q) (local.get $end)))
      (i64.store (local.get $p) (i64.load (local.get $q)))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 8)))
      (br $again))))

;; $ld_walk_frame: one frame of the walk (SPEC_LADDER 3, One frame; referee `Ladder::walk_frame`).
;; order 0: the read, then the travel (the base kernel's). order 1: the travel, then the read. Then t
;; goes up by one. Reads order @40. Writes t @8.
(func $ld_walk_frame
  (if (i32.eqz (i32.load offset=40 (global.get $HEADL)))   ;; order
    (then (call $ld_read) (call $ld_travel))
    (else (call $ld_travel) (call $ld_read)))
  (i64.store offset=8 (global.get $HEADL)                  ;; t
    (i64.add (i64.load offset=8 (global.get $HEADL)) (i64.const 1))))
