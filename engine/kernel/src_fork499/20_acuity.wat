;; =====================================================================================================
;; 20_acuity.wat -- tier S0, acuity: fine or coarse, per view.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The screen shows the line of cells at some zoom. When one pixel holds one cell or less, the walk is
;;   run cell by cell and every cell is drawn: that is fine. When a pixel holds many cells, the cells
;;   are set aside in the bank and only the thing's totals are kept and drawn: that is coarse. Zoom back
;;   in and the bank is brought back and the walk is run forward to the present frame, so nothing is
;;   lost. Every switch is written in the ledger.
;;
;; WHY IT EXISTS.
;;   It is S0's allocator (engine/SCAFFOLD.md 3 to 5): acuity, how many cells a pixel holds, decides
;;   whether the walk is drawn or its totals. The holon's ledger records each transition (SCAFFOLD 4,
;;   coarsen and refine). Gates K4 (the zoom script posts two rows, coarsen at frame 100 and refine at
;;   frame 200, and the final cells equal the never-coarsened run's bits) and K5 (marks after every frame
;;   of the zoom script) read it (SPEC.md 10, scripts straight(a) and zoom(a)).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Light moves one cell every frame, and nothing goes faster." The coarse reach is t, that one cell
;;   per frame. The rung's live scene is drawn from holon_closure::walk3::Walk3; no rung loads this
;;   kernel today. Straight line step 1.
;;
;; LEAN.
;;   lean/CIRISHolon/StraightLine.lean, `step1_one_cell_per_frame`: after n frames a site depends only on
;;   sites within n cells, and the mover reaches that edge. $reach's coarse arm returns that edge, t.
;;
;; SPEC.    engine/kernel/SPEC.md section 6 (acuity); section 5 (the coarse totals); section 3 (header).
;; REFEREE. engine/crates/holon-kernel-ref/src/lib.rs, `Kernel::set_view`, `Kernel::set_budget`,
;;          `Kernel::allocate`, `Kernel::ledger_post`, `Kernel::coarsen`, `Kernel::refine`,
;;          `Kernel::frame`, `Kernel::t`, `Kernel::norm`, `Kernel::second_moment`, `Kernel::reach`.
;;          Bit for bit. The referee keeps its walk at bank_t while coarse (its walk is the bank); the
;;          kernel copies cells to the bank and back. Both give the same bits (gate K4).
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC.md section 3).
;;   $LEDGER 0x10000, 256 rows x 32 bytes: per row t i64 @0, tier i32 @8 (0 for S0), dir i32 @12
;;           (1 coarsen, 2 refine), quantity f64 @16 (the thing's total moved), price f64 @24 (cpp at
;;           the transition: the allocator's cost in SCAFFOLD's sense). Row c begins at $LEDGER + 32 c.
;;   Reads and writes $CELLS and $BANK (10_walk.wat's layout) through 10_walk's copy and zero.
;;   Header (base 0): reads and writes t @8, cpp @32, view_w @40, state @44, bank_t @48,
;;   ledger_count @60, budget_marks @64, budget_work @68; reads b @24 and mark_count @56.
;;
;; CALLS.   10_walk.wat: $fine_zero $fine_copy $step_fine $norm_fine $m2_fine $reach_fine.
;;          40_marks.wat: $marks. Globals $LEDGER $CELLS $BANK.
;; CALLED BY. 40_marks.wat: $reach and $second_moment (for the holon mark and pick).
;; EXPORTS. "set_view", "set_budget", "frame", "t", "norm", "second_moment", "reach".
;; CERTIFIED. engine/kernel/S0_RESULTS.md (K4, K5); pins.sha256; gate.mjs; plants.sh ledger_unposted
;;          and bank_not_restored (both turn K4 red).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   coarsen takes the total BEFORE it zeroes the cells, then banks, zeroes, sets bank_t and state, and
;;   posts. refine restores the bank, sets t to bank_t and steps the walk to the old t, frame by frame,
;;   before it posts. frame does the switch first, then the frames, then the marks. The coarse second
;;   moment is (1 - b) times (t times t), grouped so. coarsen zeroes CELLS after banking them: a coarse
;;   holon carries no cells, so a refine that does not restore the bank is caught by K4 (SCAFFOLD 7,
;;   its first amendment).
;;
;; CONSTANTS.
;;   601    = $WIDTH: the fine walk needs a budget of one unit of work per cell, all 601 cells.
;;   2404   = 601 cells x 32 bytes / 8: one cell region in eight-byte slots (10_walk.wat's unit).
;;   256    = ledger rows, 0x10000 to 0x12000 at 32 bytes a row (SPEC.md 3).
;;   300    = $HALF: the last frame the walk reaches without its front touching the edge.
;;   1.0    = the cells per pixel at or below which the view is fine.
;; =====================================================================================================

;; set_view(cpp, w) (export): the screen's view, not the holon's (SPEC.md 6; referee `Kernel::set_view`).
;;   cpp: cells per device pixel, f64; S0's scripts use 1, 2, 4, 8.
;;   w: view width in device pixels, i32.
;; Writes header cpp @32 and view_w @40. Takes effect at the next frame.
(func $set_view (export "set_view") (param $cpp f64) (param $w i32)
  (f64.store offset=32 (i32.const 0) (local.get $cpp))
  (i32.store offset=40 (i32.const 0) (local.get $w)))

;; set_budget(marks, work) (export): how much the host lets one frame cost (SPEC.md 6; referee
;; `Kernel::set_budget`).
;;   marks: the most draw records a frame writes, the holon's own included.
;;   work: units of work a frame is allowed; the fine walk costs 601, one per cell.
;; Writes header budget_marks @64 and budget_work @68.
(func $set_budget (export "set_budget") (param $marks i32) (param $work i32)
  (i32.store offset=64 (i32.const 0) (local.get $marks))
  (i32.store offset=68 (i32.const 0) (local.get $work)))

;; $allocate -> i32: the acuity rule. 1 (fine) if cpp <= 1.0 and budget_work >= 601, else 0 (coarse)
;; (SPEC.md 6; referee `Kernel::allocate`).
;; Reads header cpp @32 and budget_work @68. A NaN cpp compares false and gives 0, as in the referee.
(func $allocate (result i32)
  (i32.and
    (f64.le (f64.load offset=32 (i32.const 0)) (f64.const 1))
    (i32.ge_s (i32.load offset=68 (i32.const 0)) (i32.const 601))))

;; $ledger_post(dir, quantity): write one ledger row for a transition (SPEC.md 6; referee
;; `Kernel::ledger_post`).
;;   dir: 1 coarsen, 2 refine.
;;   quantity: the thing's total at the transition, no unit (a share of one thing).
;; Row ledger_count gets (t, tier 0, dir, quantity, price = cpp); then ledger_count + 1.
;; Reads header t @8, cpp @32, ledger_count @60. Writes LEDGER row c and ledger_count @60.
;; Must not break: at 256 rows it writes nothing and leaves the count at 256.
(func $ledger_post (param $dir i32) (param $quantity f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  ;; the ledger is full at 256 rows: post nothing
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  ;; row address: LEDGER + c x 32 (shift by 5)
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=8 (i32.const 0)))
  (i32.store offset=8 (local.get $row) (i32.const 0))
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $quantity))
  (f64.store offset=24 (local.get $row) (f64.load offset=32 (i32.const 0)))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

;; $coarsen: fine to coarse. Hand the thing's total to the ledger, bank the cells, keep only totals
;; (SPEC.md 6, as amended; referee `Kernel::coarsen`).
;; Reads CELLS and header t @8. Writes BANK, CELLS (zeroed), bank_t @48, state @44, one ledger row.
;; Must not break: the total is taken first, from the cells before they are zeroed.
(func $coarsen
  (local $q f64)
  ;; 1. q = the fine total, from the cells as they stand
  (local.set $q (call $norm_fine))
  ;; 2. copy CELLS to BANK, one whole region, 2404 eight-byte slots
  (call $fine_copy (global.get $BANK) (global.get $CELLS) (i32.const 2404))
  ;; 3. the fine state is released: a coarse holon carries no cells (SPEC.md 6, amended)
  (call $fine_zero (global.get $CELLS) (i32.const 2404))
  ;; 4. bank_t = t, state = 1 (coarse), post the transition with dir 1
  (i64.store offset=48 (i32.const 0) (i64.load offset=8 (i32.const 0)))
  (i32.store offset=44 (i32.const 0) (i32.const 1))
  (call $ledger_post (i32.const 1) (local.get $q)))

;; $refine: coarse to fine. Restore the bank and run the walk forward from bank_t to the present
;; frame, then post (SPEC.md 6; referee `Kernel::refine`).
;; Reads BANK and header t @8, bank_t @48. Writes CELLS, SCRATCH (through $step_fine), t @8, state @44,
;; one ledger row.
;; Must not break: the frames are replayed one $step_fine at a time, so the cells come back with the
;; same bits as a run never coarsened (gate K4). Callers keep t <= 300, so the replay never passes 300.
(func $refine
  (local $target i64)
  ;; 1. target = t, the present frame
  (local.set $target (i64.load offset=8 (i32.const 0)))
  ;; 2. copy BANK to CELLS, then t = bank_t
  (call $fine_copy (global.get $CELLS) (global.get $BANK) (i32.const 2404))
  (i64.store offset=8 (i32.const 0) (i64.load offset=48 (i32.const 0)))
  ;; 3. one frame of the walk per pass until t = target; $step_fine adds one to t
  (block $done
    (loop $again
      (br_if $done (i64.ge_u (i64.load offset=8 (i32.const 0)) (local.get $target)))
      (call $step_fine)
      (br $again)))
  ;; 4. state = 0 (fine), post the transition with dir 2 and the fine total
  (i32.store offset=44 (i32.const 0) (i32.const 0))
  (call $ledger_post (i32.const 2) (call $norm_fine)))

;; frame(n) (export) -> i32: advance the walk n frames and draw once (SPEC.md 6; referee
;; `Kernel::frame`).
;;   n: frames asked for, i32; clamped to [0, 300 - t].
;; Result: mark_count, the number of 52-byte draw records written.
;; Reads and writes the header and the regions of 10_walk and 40_marks.
;; Must not break: the switch (step 1) happens before the frames (step 2), the marks (step 3) after.
(func $frame (export "frame") (param $n i32) (result i32)
  (local $rem i64) (local $n64 i64) (local $k i32)
  ;; 1. fine <-> coarse
  ;;    fine and the rule says coarse: coarsen. Coarse and the rule says fine: refine.
  (if (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (if (i32.eqz (call $allocate)) (then (call $coarsen))))
    (else (if (call $allocate) (then (call $refine)))))
  ;; 2. n <- clamp(min(n, 300 - t), 0, ..)
  ;;    rem = 300 - t, the frames left before the front would reach the edge; n64 = min(n, rem), then
  ;;    at least 0 (a t past 300 gives rem < 0 and so 0 frames).
  (local.set $rem (i64.sub (i64.const 300) (i64.load offset=8 (i32.const 0))))
  (local.set $n64 (i64.extend_i32_s (local.get $n)))
  (if (i64.gt_s (local.get $n64) (local.get $rem)) (then (local.set $n64 (local.get $rem))))
  (if (i64.lt_s (local.get $n64) (i64.const 0)) (then (local.set $n64 (i64.const 0))))
  (if (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then
      ;; fine: n64 frames of the walk, one $step_fine each; each adds one to t
      (local.set $k (i32.wrap_i64 (local.get $n64)))
      (block $done
        (loop $again
          (br_if $done (i32.eqz (local.get $k)))
          (call $step_fine)
          (local.set $k (i32.sub (local.get $k) (i32.const 1)))
          (br $again))))
    (else
      ;; coarse: the frames are counted, not run; t = t + n64
      (i64.store offset=8 (i32.const 0) (i64.add (i64.load offset=8 (i32.const 0)) (local.get $n64)))))
  ;; 3. marks; return mark_count @56
  (call $marks)
  (i32.load offset=56 (i32.const 0)))

;; t() (export) -> i64: frames taken, header t @8 (SPEC.md 6; referee `Kernel::t`).
(func $t (export "t") (result i64)
  (i64.load offset=8 (i32.const 0)))

;; norm() (export) -> f64: the thing's total (SPEC.md 6 and 5; referee `Kernel::norm`). Fine: the
;; sum over cells ($norm_fine). Coarse: exactly 1.0, the total the walk keeps.
;; Reads header state @44 and, when fine, CELLS.
(func $norm (export "norm") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (call $norm_fine))
    (else (f64.const 1))))

;; second_moment() (export) -> f64: the spread, mean of j^2, in cells^2 (SPEC.md 6 and 5; referee
;; `Kernel::second_moment`). Fine: $m2_fine. Coarse: Konno's limit, (1 - b) x (f64(t) x f64(t)),
;; since m2 / t^2 -> 1 - sqrt(1 - a^2) = 1 - b.
;; Reads header state @44, b @24, t @8 (t converted unsigned, as the referee's u64 to f64).
;; Must not break: the grouping (1 - b) times (t times t).
(func $second_moment (export "second_moment") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (call $m2_fine))
    (else
      (f64.mul
        (f64.sub (f64.const 1) (f64.load offset=24 (i32.const 0)))
        (f64.mul
          (f64.convert_i64_u (i64.load offset=8 (i32.const 0)))
          (f64.convert_i64_u (i64.load offset=8 (i32.const 0))))))))

;; reach() (export) -> i32: the front, in cells from the start (SPEC.md 6 and 5; referee
;; `Kernel::reach`). Fine: $reach_fine. Coarse: t, one cell per frame (step 1).
;; Reads header state @44, t @8 and, when fine, CELLS.
(func $reach (export "reach") (result i32)
  (if (result i32) (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (call $reach_fine))
    (else (i32.wrap_i64 (i64.load offset=8 (i32.const 0))))))
