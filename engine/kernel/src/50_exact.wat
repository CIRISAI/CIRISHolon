;; =====================================================================================================
;; 50_exact.wat -- tier S0, the exact arm: the walk in whole numbers.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The same walk as 10_walk.wat, on a line of 121 cells, with every amplitude kept as a whole number
;;   so nothing is ever rounded. Each frame, every cell mixes its two arrows by adding and subtracting
;;   them (the coin, a turn at one site), and then every arrow moves one cell its own way (the travel).
;;   Because nothing is rounded, the total is known exactly: it doubles every frame.
;;
;; WHY IT EXISTS.
;;   It checks the walk with no rounding at all, on two device classes: the kernel and a graphics card
;;   must give the same 484 integers. Gates X1 (the exact norm equals 2^(t+1) at each of 60 frames),
;;   X2 (the kernel's 484 integers equal the referee's at every frame) and X3 (the graphics card's 484
;;   integers at frame 60 equal the kernel's, gpu/exact.wgsl run by gpu/exact.html) read it
;;   (S0_RESULTS.md; SPEC.md 10, script exact).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Light moves one cell every frame, and nothing goes faster." No rung loads this kernel today; scene
;;   1 draws from holon_closure::walk3::Walk3. Straight line step 1 (one cell per frame) and step 10 (a
;;   turn at one site has reach zero).
;;
;; LEAN.
;;   lean/CIRISHolon/StraightLine.lean, `step1_one_cell_per_frame`: after n frames a site depends only on
;;   sites within n cells, and the mover reaches that edge. $exact_step's travel moves each arrow one
;;   cell, so after 60 frames the front is at cell 0 and cell 120 and nothing leaves the line.
;;   lean/CIRISHolon/StraightLine.lean, `reach_onsite`: a map done at one site has reach zero. The coin
;;   of $exact_step is such a map. That the exact norm is 2^(t+1): none found.
;;
;; SPEC.    engine/kernel/SPEC.md section 8 (the exact arm); section 3 (regions XCELLS, XSCRATCH and
;;          header exact_t @72).
;; REFEREE. engine/crates/holon-kernel-ref/src/exact.rs, `Exact::new` (exact_init), `Exact::step`,
;;          `Exact::norm`, field `Exact::t`. Bit for bit. The coin is the Hadamard coin of Aharonov,
;;          Davidovich and Zagury's walk, unscaled.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC.md section 3).
;;   $XCELLS   0x20000, 121 cells x 16 bytes: per cell r_re @0, r_im @4, l_re @8, l_im @12, i32 each.
;;             Cell i begins at $XCELLS + 16 i; cell 60 is the start.
;;   $XSCRATCH 0x21000, same layout: the travel's target.
;;   Header (base 0): exact_t @72 i32, frames taken by the exact arm.
;;
;; CALLS.     nothing outside this fragment. Reads globals $XCELLS $XSCRATCH $XWIDTH $XHALF.
;; CALLED BY. none (the host calls the exports).
;; EXPORTS.   "exact_init", "exact_step", "exact_norm", "exact_t".
;; CERTIFIED. engine/kernel/S0_RESULTS.md (X1, X2, X3); pins.sha256; gate.mjs; gpu/check.mjs;
;;          plants.sh exact_swapped (X2 red, X1 green), exact_unwidened (X1 red), v128 (K7 red).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Integer arithmetic only, and it wraps as the referee's wrapping add and subtract do; within 60
;;   frames nothing overflows (CONSTANTS). The turn takes the new values from the OLD four values held in
;;   locals. The travel moves values and does no arithmetic. The norm widens each value to 64 bits
;;   BEFORE it squares it. The true amplitude is m / sqrt(2)^(t+1): this is the fine walk at
;;   a = b = 1/sqrt 2 with every amplitude scaled by sqrt(2)^(t+1), so every amplitude is an integer.
;;
;; CONSTANTS.
;;   121 = $XWIDTH = 2 x 60 + 1 cells: the start cell and 60 on each side.
;;   60  = the last frame. The norm at frame t is 2^(t+1), so at frame 60 it is 2^61 and every
;;         amplitude has |m| <= 2^30.5 < 2^31: it fits an i32 and the i64 norm does not overflow.
;;         (The largest |m| at frame 60 is 414,631,685.)
;;   16  = bytes of one cell (four i32). 484 = 121 x 4, the i32 slots of one region.
;;   72  = header exact_t's byte offset (SPEC.md 3).
;; =====================================================================================================

;; exact_init() (export): start the exact walk. One thing in the middle cell, at frame zero (SPEC.md 8;
;; referee `Exact::new`).
;; Writes XCELLS, XSCRATCH (zeroed), cell 60's r_re = 1 and l_im = 1, header exact_t @72 = 0.
;; The start (right, left) = (1, i) is the fine walk's start (1, i) / sqrt 2, scaled by sqrt 2.
(func $exact_init (export "exact_init")
  (local $p i32) (local $end i32)
  ;; zero XCELLS and XSCRATCH, 121*16 bytes each, one i32 at a time
  (local.set $p (global.get $XCELLS))
  (local.set $end (i32.add (global.get $XCELLS) (i32.mul (global.get $XWIDTH) (i32.const 16))))
  (block $d0
    (loop $l0
      (br_if $d0 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l0)))
  (local.set $p (global.get $XSCRATCH))
  (local.set $end (i32.add (global.get $XSCRATCH) (i32.mul (global.get $XWIDTH) (i32.const 16))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l1)))
  ;; cell XHALF: r = (1, 0), l = (0, 1)
  ;;    p = XCELLS + 60 x 16; r_re @0 = 1, l_im @12 = 1
  (local.set $p (i32.add (global.get $XCELLS) (i32.mul (global.get $XHALF) (i32.const 16))))
  (i32.store offset=0 (local.get $p) (i32.const 1))
  (i32.store offset=12 (local.get $p) (i32.const 1))
  ;; exact_t = 0 (header, byte 72)
  (i32.store (i32.const 72) (i32.const 0)))

;; exact_step() (export): one frame of the exact walk, the coin then the travel (SPEC.md 8; referee
;; `Exact::step`). Does nothing once exact_t >= 60.
;; Reads and writes XCELLS and XSCRATCH; bumps header exact_t @72 by one.
;; Must not break: the coin takes every new value from the OLD four values of the cell, held in locals;
;; l' is r minus l, in that order (plant exact_swapped reverses it).
(func $exact_step (export "exact_step")
  (local $i i32) (local $p i32) (local $q i32) (local $end i32)
  (local $rr i32) (local $ri i32) (local $lr i32) (local $li i32)
  ;; 0. at frame 60 the arm stops (header exact_t, byte 72)
  (if (i32.ge_s (i32.load (i32.const 72)) (i32.const 60)) (then (return)))
  ;; 1. the coin (a turn at one site), in place, from the old values held in locals
  ;;    THE TURN. r' = r + l, l' = r - l, on the real parts and on the imaginary parts alike: the
  ;;    Hadamard coin times sqrt 2. It touches one cell at a time, so it moves nothing: reach zero.
  ;;    One pass per cell i, 0 to 120.
  (local.set $i (i32.const 0))
  (block $dr
    (loop $lr_
      (br_if $dr (i32.ge_u (local.get $i) (global.get $XWIDTH)))
      (local.set $p (i32.add (global.get $XCELLS) (i32.mul (local.get $i) (i32.const 16))))
      (local.set $rr (i32.load offset=0 (local.get $p)))
      (local.set $ri (i32.load offset=4 (local.get $p)))
      (local.set $lr (i32.load offset=8 (local.get $p)))
      (local.set $li (i32.load offset=12 (local.get $p)))
      ;; r_re' = r_re + l_re; r_im' = r_im + l_im; l_re' = r_re - l_re; l_im' = r_im - l_im
      (i32.store offset=0 (local.get $p) (i32.add (local.get $rr) (local.get $lr)))
      (i32.store offset=4 (local.get $p) (i32.add (local.get $ri) (local.get $li)))
      (i32.store offset=8 (local.get $p) (i32.sub (local.get $rr) (local.get $lr)))
      (i32.store offset=12 (local.get $p) (i32.sub (local.get $ri) (local.get $li)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lr_)))
  ;; 2. the travel
  ;;    THE TRAVEL. Every right-mover moves one cell right, every left-mover one cell left, nothing
  ;;    farther: the one cell per frame of step 1. It writes into a cleared XSCRATCH so no cell is read
  ;;    after it has been written.
  ;;    First, zero XSCRATCH, one i32 slot a pass.
  (local.set $q (global.get $XSCRATCH))
  (local.set $end (i32.add (global.get $XSCRATCH) (i32.mul (global.get $XWIDTH) (i32.const 16))))
  (block $dz
    (loop $lz
      (br_if $dz (i32.ge_u (local.get $q) (local.get $end)))
      (i32.store (local.get $q) (i32.const 0))
      (local.set $q (i32.add (local.get $q) (i32.const 4)))
      (br $lz)))
  ;; right-movers to i+1 (if i+1 < 121), left-movers to i-1 (if i > 0)
  ;;    One pass per source cell i, 0 to 120. An arrow that would leave the line is dropped, as in the
  ;;    referee; within 60 frames none reaches the edge.
  (local.set $i (i32.const 0))
  (block $dt
    (loop $lt
      (br_if $dt (i32.ge_u (local.get $i) (global.get $XWIDTH)))
      (local.set $p (i32.add (global.get $XCELLS) (i32.mul (local.get $i) (i32.const 16))))
      (if (i32.lt_u (i32.add (local.get $i) (i32.const 1)) (global.get $XWIDTH))
        (then
          ;; q = XSCRATCH + 16 (i + 1); its r_re @0 and r_im @4
          (local.set $q (i32.add (global.get $XSCRATCH) (i32.mul (i32.add (local.get $i) (i32.const 1)) (i32.const 16))))
          (i32.store offset=0 (local.get $q) (i32.load offset=0 (local.get $p)))
          (i32.store offset=4 (local.get $q) (i32.load offset=4 (local.get $p)))))
      (if (i32.gt_u (local.get $i) (i32.const 0))
        (then
          ;; q = XSCRATCH + 16 (i - 1); its l_re @8 and l_im @12
          (local.set $q (i32.add (global.get $XSCRATCH) (i32.mul (i32.sub (local.get $i) (i32.const 1)) (i32.const 16))))
          (i32.store offset=8 (local.get $q) (i32.load offset=8 (local.get $p)))
          (i32.store offset=12 (local.get $q) (i32.load offset=12 (local.get $p)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lt)))
  ;; 3. copy scratch to cells
  ;;    484 = 121 x 4 i32 slots, slot i at byte 4 i (shift by 2). Copies bits; no arithmetic.
  (local.set $i (i32.const 0))
  (local.set $end (i32.mul (global.get $XWIDTH) (i32.const 4)))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $i) (local.get $end)))
      (i32.store
        (i32.add (global.get $XCELLS) (i32.shl (local.get $i) (i32.const 2)))
        (i32.load (i32.add (global.get $XSCRATCH) (i32.shl (local.get $i) (i32.const 2)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lc)))
  ;; 4. exact_t + 1 (header, byte 72)
  (i32.store (i32.const 72) (i32.add (i32.load (i32.const 72)) (i32.const 1))))

;; exact_norm() (export) -> i64: the total, the sum of the squares of all 484 integers (SPEC.md 8;
;; referee `Exact::norm`). It equals 2^(exact_t + 1) exactly (gate X1).
;; Reads XCELLS. Sum order: slot 0 to slot 483 (cell by cell, r_re, r_im, l_re, l_im), from 0.
;; $i and $s start at 0 (locals start at zero).
;; Must not break: each value is widened to i64 BEFORE it is squared (plant exact_unwidened squares
;; in 32 bits: from frame 34 on a square passes 2^31 - 1, the first value being 59,192).
(func $exact_norm (export "exact_norm") (result i64)
  (local $i i32) (local $end i32) (local $s i64) (local $v i64)
  (local.set $end (i32.mul (global.get $XWIDTH) (i32.const 4)))
  ;; one pass per i32 slot
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_u (local.get $i) (local.get $end)))
      ;; v = the slot's value, sign-extended to 64 bits; s = s + v v
      (local.set $v (i64.extend_i32_s
        (i32.load (i32.add (global.get $XCELLS) (i32.shl (local.get $i) (i32.const 2))))))
      (local.set $s (i64.add (local.get $s) (i64.mul (local.get $v) (local.get $v))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ln)))
  (local.get $s))

;; exact_t() (export) -> i32: frames taken by the exact arm, header exact_t @72 (SPEC.md 8).
(func $exact_t (export "exact_t") (result i32)
  (i32.load (i32.const 72)))
