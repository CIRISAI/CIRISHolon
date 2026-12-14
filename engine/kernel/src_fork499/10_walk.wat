;; =====================================================================================================
;; 10_walk.wat -- tier S0, the fine law: the walk on one axis.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A line of 601 cells. Every cell holds two arrows of amplitude: one that moves right and one that
;;   moves left. Each frame, every cell mixes its own two arrows (the coin), and then every arrow moves
;;   one cell its own way (the travel). Nothing ever moves farther than one cell in one frame.
;;
;; WHY IT EXISTS.
;;   It is the root of the kernel: the walk at its smallest, on one direction of space. It answers the
;;   first question of the straight line: does a world that updates in steps, one cell per frame, keep
;;   its total, spread as a wave and never outrun one cell per frame? The S0 gates read exactly that:
;;   the total ($norm_fine), the spread ($m2_fine) and the front ($reach_fine), frame by frame.
;;   Every later tier (the three-axis walk 60_walk3, the read tier a0_read1r, the hand d0_hand1) is
;;   this law with more axes or more carried state.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Light moves one cell every frame, and nothing goes faster." The rung's live cloud is drawn from the
;;   three-axis walk (60_walk3.wat; holon_closure::walk3::Walk3); this fragment is the same law on one
;;   axis. Straight line step 1 (one cell per frame) and step 4 (the two step orders of a frame).
;;
;; LEAN.
;;   lean/CIRISHolon/StraightLine.lean, `step1_one_cell_per_frame`: after n frames a site depends only on
;;   sites within n cells, and the mover reaches that edge. $reach_fine reads it: reach = t.
;;   lean/CIRISHolon/StraightLine.lean, `step4_frame_read_backward`: the inverse of travel-then-read is
;;   the mirror image of read-then-travel. This fragment runs the read-then-travel order (SPEC.md 4).
;;   The coin of $step_fine acts at one site, so it is a read in StraightLine's wide sense ("a read is
;;   anything done at one site"; step 10: a read at one site has reach zero), and SPEC.md 4 names its
;;   step "read". It is a turn of the cell's two arrows and keeps the whole. It is not the read of
;;   Read.lean, the tower's read that keeps one part and marks the rest; the read tier a0_read1r
;;   takes that one.
;;
;; SPEC.    engine/kernel/SPEC.md section 4 (the fine law); section 3 (memory and header).
;; REFEREE. engine/crates/holon-closure/src/walk.rs, `Walk::new`, `Walk::step`, `Walk::norm`,
;;          `Walk::second_moment`, `Walk::reach`, `Walk::amplitudes`. Bit for bit.
;;          The walk is the discrete-time Dirac walk of D'Ariano and Perinotti; at a = 1/sqrt 2 it is
;;          the Hadamard walk of Aharonov, Davidovich and Zagury; its spread obeys Konno's limit law
;;          <x^2> / t^2 -> 1 - sqrt(1 - a^2) (credits as the referee's module comment gives them).
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC.md section 3).
;;   $CELLS   0x1000, 601 cells x 32 bytes: per cell r_re, r_im, l_re, l_im, f64 each.
;;   $SCRATCH 0x6000, same layout: the travel's target.
;;   $BANK    0xB000, same layout: zeroed here, filled by 20_acuity's coarsen.
;;   Header (base 0, SPEC.md 3), written by $init and $step_fine: regime @0 i32, t @8 i64, a @16 f64,
;;   b @24 f64, cpp @32 f64, view_w @40 i32, state @44 i32, bank_t @48 i64, mark_count @56 i32,
;;   ledger_count @60 i32, budget_marks @64 i32, budget_work @68 i32.
;;   Cell i (0 to 600) sits at the centred coordinate j = i - 300; cell i begins at $CELLS + 32 i.
;;
;; CALLS.   nothing outside this fragment. Reads globals $CELLS $SCRATCH $BANK $WIDTH $H (00_memory).
;; CALLED BY. 20_acuity.wat: $fine_zero $fine_copy $step_fine $norm_fine $m2_fine $reach_fine.
;; EXPORTS. "init".
;; CERTIFIED. engine/kernel/S0_RESULTS.md; pins.sha256; gate.mjs scripts straight(a) and zoom(a) of
;;          SPEC.md section 10.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The gates compare bits. Every f64 operation runs in the
;; order SPEC.md 4 writes it: two multiplies, then one add or subtract, left operand first; every total
;; is one left-to-right sum over i = 0..600 from +0.0. The travel moves bits (i64 load and store) and
;; does no arithmetic.
;; =====================================================================================================

;; $fine_zero(base, words): zero `words` i64 words from byte address `base` (SPEC.md 4, init step 2
;; and travel step 2). 2404 words = 601 cells x 32 bytes / 8: one whole region.
;; Writes [base, base + 8 words). Reads nothing. `base` is used as the moving pointer.
(func $fine_zero (param $base i32) (param $words i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $base) (i32.shl (local.get $words) (i32.const 3))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $base) (local.get $end)))
      (i64.store (local.get $base) (i64.const 0))
      (local.set $base (i32.add (local.get $base) (i32.const 8)))
      (br $again))))

;; $fine_copy(dst, src, words): copy `words` i64 words from `src` to `dst` (SPEC.md 4, travel step 3).
;; The regions never overlap. Copies bits; no arithmetic.
(func $fine_copy (param $dst i32) (param $src i32) (param $words i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $src) (i32.shl (local.get $words) (i32.const 3))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $src) (local.get $end)))
      (i64.store (local.get $dst) (i64.load (local.get $src)))
      (local.set $src (i32.add (local.get $src) (i32.const 8)))
      (local.set $dst (i32.add (local.get $dst) (i32.const 8)))
      (br $again))))

;; $walk_sum4(p) -> f64: how much of the thing sits in the cell at byte address `p`, its four squared
;; amplitudes added: ((r_re*r_re + r_im*r_im) + l_re*l_re) + l_im*l_im (SPEC.md 4, fine totals).
;; The grouping is the referee's left-to-right `+` in `Walk::norm`; do not regroup.
(func $walk_sum4 (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))

;; init(a) (export): start the walk. One thing in the middle cell, at frame zero (SPEC.md 4, init).
;;   a: the coin, cos(theta), no unit; clamped to [0, 1]. a is the share of a mover that goes on as it
;;      was; b = sqrt(1 - a*a) is the share that turns around (rung 4, "what mass is": the more often a
;;      thing turns around, the heavier it is).
;; Writes the header (a @16, b @24 and the fields of step 3), zeroes CELLS, SCRATCH and BANK, and
;; places the start. Must not break: `regime` is stored last.
(func $init (export "init") (param $a f64)
  (local $b f64)
  ;; 1. clamp, b
  ;;    a <- max(0, min(1, a)); b <- sqrt(1 - a*a). The one sqrt of the tier, taken once, at init.
  (local.set $a (f64.max (f64.const 0) (f64.min (f64.const 1) (local.get $a))))
  (local.set $b (f64.sqrt (f64.sub (f64.const 1) (f64.mul (local.get $a) (local.get $a)))))
  (f64.store offset=16 (i32.const 0) (local.get $a))   ;; header a
  (f64.store offset=24 (i32.const 0) (local.get $b))   ;; header b
  ;; 2. zero CELLS, SCRATCH, BANK (601*32/8 = 2404 words each); the start cell
  (call $fine_zero (global.get $CELLS) (i32.const 2404))
  (call $fine_zero (global.get $SCRATCH) (i32.const 2404))
  (call $fine_zero (global.get $BANK) (i32.const 2404))
  ;; cell 300: r = (H, 0), l = (0, H)
  ;;    The thing starts in the middle cell as (right, left) = (1, i) / sqrt 2, which keeps the spread
  ;;    symmetric (referee `Walk::new`). $H = 1/sqrt 2, bits 0x3FE6A09E667F3BCD (00_memory).
  ;;    9600 = 300 x 32, the byte offset of cell 300's r_re; 9624 = 9600 + 24, its l_im.
  (f64.store offset=9600 (global.get $CELLS) (global.get $H))
  (f64.store offset=9624 (global.get $CELLS) (global.get $H))
  ;; 3. header
  ;;    t = 0, state = 0 (fine), bank_t = 0, mark_count = 0, ledger_count = 0, cpp = 1.0 (one cell a
  ;;    device pixel), view_w = 601 pixels, budget_marks = 1024, budget_work = 601 cells, regime = 1.
  (i64.store offset=8 (i32.const 0) (i64.const 0))     ;; t
  (i32.store offset=44 (i32.const 0) (i32.const 0))    ;; state
  (i64.store offset=48 (i32.const 0) (i64.const 0))    ;; bank_t
  (i32.store offset=56 (i32.const 0) (i32.const 0))    ;; mark_count
  (i32.store offset=60 (i32.const 0) (i32.const 0))    ;; ledger_count
  (f64.store offset=32 (i32.const 0) (f64.const 1))    ;; cpp
  (i32.store offset=40 (i32.const 0) (i32.const 601))  ;; view_w
  (i32.store offset=64 (i32.const 0) (i32.const 1024)) ;; budget_marks
  (i32.store offset=68 (i32.const 0) (i32.const 601))  ;; budget_work
  (i32.store offset=0 (i32.const 0) (i32.const 1)))    ;; regime

;; $step_fine: one frame of the walk, read then travel (SPEC.md 4, $step_fine, steps 1 to 3).
;; Reads and writes CELLS; writes SCRATCH; bumps header t by one. No parameters, no result.
;; Callers keep t <= 300 (SPEC.md 6, step 2: n <- min(n, 300 - t)), so the front never reaches the
;; lattice's edge and the travel drops nothing.
;; Must not break: the read takes every new value from the OLD four values of the cell, held in
;; locals; each new value is two multiplies then one add or subtract, left operand first.
(func $step_fine
  (local $a f64) (local $b f64)
  (local $rre f64) (local $rim f64) (local $lre f64) (local $lim f64)
  (local $p i32) (local $end i32) (local $i i32) (local $q i32)
  (local.set $a (f64.load offset=16 (i32.const 0)))   ;; header a
  (local.set $b (f64.load offset=24 (i32.const 0)))   ;; header b
  ;; 1. read, in place, from the OLD values held in locals
  ;;    THE TURN (the SPEC's step 1, named read there). In every cell the coin mixes the right-mover
  ;;    and the left-mover:
  ;;      r' = a r + b l,   l' = b r - a l   (real and imaginary parts alike).
  ;;    The coin [[a, b], [b, -a]] is real and symmetric and squares to one: it is its own inverse and
  ;;    its own adjoint. It touches one cell at a time, so it moves nothing: reach zero.
  (local.set $p (global.get $CELLS))
  (local.set $end (i32.add (global.get $CELLS) (i32.mul (global.get $WIDTH) (i32.const 32))))
  (loop $read
    (local.set $rre (f64.load offset=0 (local.get $p)))
    (local.set $rim (f64.load offset=8 (local.get $p)))
    (local.set $lre (f64.load offset=16 (local.get $p)))
    (local.set $lim (f64.load offset=24 (local.get $p)))
    ;; r_re' = a*r_re + b*l_re
    (f64.store offset=0 (local.get $p)
      (f64.add (f64.mul (local.get $a) (local.get $rre)) (f64.mul (local.get $b) (local.get $lre))))
    ;; r_im' = a*r_im + b*l_im
    (f64.store offset=8 (local.get $p)
      (f64.add (f64.mul (local.get $a) (local.get $rim)) (f64.mul (local.get $b) (local.get $lim))))
    ;; l_re' = b*r_re - a*l_re
    (f64.store offset=16 (local.get $p)
      (f64.sub (f64.mul (local.get $b) (local.get $rre)) (f64.mul (local.get $a) (local.get $lre))))
    ;; l_im' = b*r_im - a*l_im
    (f64.store offset=24 (local.get $p)
      (f64.sub (f64.mul (local.get $b) (local.get $rim)) (f64.mul (local.get $a) (local.get $lim))))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $read (i32.lt_u (local.get $p) (local.get $end))))
  ;; 2. travel
  ;;    THE TRAVEL. Every right-mover moves one cell right, every left-mover one cell left, nothing
  ;;    farther: this loop is the one cell per frame of step 1. It writes into a cleared SCRATCH so no
  ;;    cell is read after it has been written. The amplitudes move as bits (i64), unrounded.
  (call $fine_zero (global.get $SCRATCH) (i32.const 2404))
  (local.set $i (i32.const 0))
  (local.set $p (global.get $CELLS))
  (local.set $q (global.get $SCRATCH))
  (loop $travel
    ;; if i + 1 < 601: SCRATCH[i+1].r <- CELLS[i].r
    ;;    offset=32 and 40 on q are the next cell's r_re and r_im.
    (if (i32.lt_s (i32.add (local.get $i) (i32.const 1)) (global.get $WIDTH))
      (then
        (i64.store offset=32 (local.get $q) (i64.load offset=0 (local.get $p)))
        (i64.store offset=40 (local.get $q) (i64.load offset=8 (local.get $p)))))
    ;; if i > 0: SCRATCH[i-1].l <- CELLS[i].l
    ;;    q - 32 is the cell before; offsets 16 and 24 are its l_re and l_im.
    (if (i32.gt_s (local.get $i) (i32.const 0))
      (then
        (i64.store offset=16 (i32.sub (local.get $q) (i32.const 32)) (i64.load offset=16 (local.get $p)))
        (i64.store offset=24 (i32.sub (local.get $q) (i32.const 32)) (i64.load offset=24 (local.get $p)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (local.set $q (i32.add (local.get $q) (i32.const 32)))
    (br_if $travel (i32.lt_s (local.get $i) (global.get $WIDTH))))
  ;; 3. copy SCRATCH to CELLS, t <- t + 1
  ;;    The frame is done: one more frame counted in the header's t @8.
  (call $fine_copy (global.get $CELLS) (global.get $SCRATCH) (i32.const 2404))
  (i64.store offset=8 (i32.const 0) (i64.add (i64.load offset=8 (i32.const 0)) (i64.const 1))))

;; $norm_fine -> f64: the total of the thing over the line, which the walk keeps at one to rounding at
;; every frame (SPEC.md 4, fine totals; referee `Walk::norm`). No unit: a share of one thing.
;; Reads CELLS. Sum order: cell 0 to cell 600, left to right, from +0.0; term $walk_sum4.
(func $norm_fine (result f64)
  (local $sum f64) (local $p i32) (local $end i32)
  (local.set $sum (f64.const 0))
  (local.set $p (global.get $CELLS))
  (local.set $end (i32.add (global.get $CELLS) (i32.mul (global.get $WIDTH) (i32.const 32))))
  (loop $again
    (local.set $sum (f64.add (local.get $sum) (call $walk_sum4 (local.get $p))))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $again (i32.lt_u (local.get $p) (local.get $end))))
  (local.get $sum))

;; $m2_fine -> f64: the spread, the mean of j^2 under the thing's density, in cells^2 (SPEC.md 4;
;; referee `Walk::second_moment`). Konno's law fixes it: m2 / t^2 -> 1 - sqrt(1 - a^2).
;; Reads CELLS. Term for cell i: (j*j) * $walk_sum4, with j = f64(i) - 300.0, exact.
;; Sum order: cell 0 to cell 600, left to right, from +0.0. $i starts at 0 (locals start at zero).
(func $m2_fine (result f64)
  (local $sum f64) (local $p i32) (local $i i32) (local $j f64)
  (local.set $sum (f64.const 0))
  (local.set $p (global.get $CELLS))
  (loop $again
    (local.set $j (f64.sub (f64.convert_i32_s (local.get $i)) (f64.const 300)))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.mul (f64.mul (local.get $j) (local.get $j)) (call $walk_sum4 (local.get $p)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $again (i32.lt_s (local.get $i) (global.get $WIDTH))))
  (local.get $sum))

;; $reach_fine -> i32: the front, the farthest cell either way from the start that holds any amplitude
;; at all, in cells (SPEC.md 4; referee `Walk::reach`). Step 1 says it is never more than t; the mover
;; makes it exactly t. 0 if no cell holds anything.
;; Reads CELLS. A cell counts if any of its four values is != 0.0; f64.ne counts -0.0 as zero, as the
;; referee's `!= 0.0` does. $far and $i start at 0 (locals start at zero).
(func $reach_fine (result i32)
  (local $far i32) (local $p i32) (local $i i32) (local $d i32)
  (local.set $p (global.get $CELLS))
  (loop $again
    (if (i32.or
          (i32.or
            (f64.ne (f64.load offset=0 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=8 (local.get $p)) (f64.const 0)))
          (i32.or
            (f64.ne (f64.load offset=16 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=24 (local.get $p)) (f64.const 0))))
      (then
        ;; d = |i - 300|, the distance of cell i from the start cell
        (local.set $d (i32.sub (local.get $i) (i32.const 300)))
        (if (i32.lt_s (local.get $d) (i32.const 0))
          (then (local.set $d (i32.sub (i32.const 0) (local.get $d)))))
        (if (i32.gt_s (local.get $d) (local.get $far))
          (then (local.set $far (local.get $d))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $again (i32.lt_s (local.get $i) (global.get $WIDTH))))
  (local.get $far))
