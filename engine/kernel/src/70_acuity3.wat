;; =====================================================================================================
;; 70_acuity3.wat -- tier S1 and S1P, the three-axis walk's acuity and marks.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The screen decides how much of the walk to show. When one pixel covers no more than one
;;   half-cell, the walk is held site by site (fine) and every site that holds anything is drawn as a
;;   small box. When the view pulls back, the walk is put away in a bank and only its totals are kept
;;   (coarse): how much there is, how far it has spread, how far its front has gone. Zooming back in
;;   takes the bank out and replays the frames, so the sites come back exactly. One round shape, the
;;   holon, is always drawn last.
;;
;; WHY IT EXISTS.
;;   It is S0's acuity (20_acuity.wat) on the three-axis tier: the frame shows the walk cell by cell
;;   or as one holon with its totals, and the two views agree (SPEC_S1 4; engine/SCAFFOLD.md section
;;   11). Every switch posts a ledger row. The gates that read it: gate3.mjs J3 the derived table
;;   (through the coarse second moment), J4 fine meets coarse, J5 acuity, J6 one holon; gate3p.mjs Q1
;;   bits, Q5 fine meets coarse, Q6 acuity and one holon (with the beat, the coarse law reads VP).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Light moves one cell every frame, and nothing goes faster." The rung's live cloud is drawn by
;;   the ladder from holon_closure::walk3::Walk3; this fragment is the kernel's own draw list for the
;;   same walk. Straight line step 1 (the coarse front is 2 t3 half-cells, t3 cells) and step 2 (the
;;   coarse spread is one number for all three axes).
;;
;; LEAN.
;;   none found for the acuity, the ledger or the marks. The coarse front, reach3 = 2 t3 half-cells,
;;   is the front of lean/CIRISHolon/StraightLine.lean `step1_one_cell_per_frame`, which
;;   60_walk3's $w3_reach_fine reads on the fine walk.
;;
;; SPEC.    engine/kernel/SPEC_S1.md section 4 (functions, marks) and section 2 (the coarse law);
;;          SPEC_S1P.md sections 2 (VP while cycling) and 3 (the refine replays by t3).
;; REFEREE. engine/crates/holon-kernel-ref/src/kernel3.rs, `Kernel3::set_view`, `set_budget`,
;;          `allocate`, `post`, `coarsen`, `refine`, `frame`, `t`, `norm`, `m2`, `reach`,
;;          `write_marks`, `marks_digest`, `ledger_bytes`; `v3`, `v3p`. Bit for bit. The referee
;;          keeps its walk while coarse (its walk is the bank); this fragment copies CELLS3 to
;;          BANK3 and zeroes CELLS3, the same digests.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC_S1 3).
;;   $MARKS3 0x1900000, 65536 x 52 bytes: one draw record a site and the holon (SPEC.md 7). A mark
;;           is a draw record, one instanced shape; it is not the read's marked branch.
;;   Header fields it writes (base 0): state3 i32 @136, bank_t3 i64 @144, cpp3 f64 @152,
;;   mark_count3 i32 @160, budget_marks3 i32 @164, budget_work3 i32 @168; t3 i64 @128 (on refine and
;;   in a coarse frame); S0's ledger_count i32 @60. Reads cycle3 i32 @176.
;;   Read and written, owned by 60_walk3: $CELLS3, $BANK3. Shared with S0: $LEDGER (0x10000), 256
;;   rows x 32 bytes: t i64 @0, tier i32 @8, dir i32 @12, quantity f64 @16, price f64 @24.
;;
;; CALLS.     60_walk3.wat: $w3_step $w3_norm_fine $w3_m2_fine $w3_reach_fine $w3_copy $w3_zero
;;            $w3_box $w3_hi. Globals $N3 $CELLS3 $BANK3 $MARKS3 $LEDGER (00_memory), $V3_BITS
;;            (61_table3), $V3P_BITS (62_table3p).
;; CALLED BY. nothing; the host calls the exports.
;; EXPORTS.   w3_set_view, w3_set_budget, w3_t, w3_norm, w3_m2, w3_reach, w3_frame, w3_marks_digest.
;; CERTIFIED. engine/kernel/S1_RESULTS.md (pins3.json, pins3.sha256; gate3.mjs, plants3.mjs);
;;            S1P_RESULTS.md (pins3p.json, pins3p.sha256; gate3p.mjs, plants3p.mjs).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The transition comes first in w3_frame, then the frames,
;; then the marks. Coarsen takes the norm before it banks; refine restores the bank, sets t3 back
;; to bank_t3 and replays with $w3_step, which reads t3, so each replayed frame has its first order.
;; The coarse second moment is (4.0 * V) * (f64(t3) * f64(t3)), grouped so. Fine marks go in
;; ascending site index; the holon is written last and alone.
;;
;; CONSTANTS.
;;   V3_BITS  = 0x3fc4379effbd6bf3 = 0.1579474209528083, V: the spread rate of the frame, cells squared
;;              per frame squared, the same on three axes (61_table3, generated; S1_RESULTS J3).
;;   V3P_BITS = 0x3fb0e4b001b3374b = 0.0659894947195571, VP: the same for the beat (62_table3p,
;;              generated; S1P_RESULTS Q4; VP / V = 0.417794).
;;   4.0: half-cells squared per cell squared (a cell is two half-cells), so 4 V is in half-cells.
;;   13: the tier's frame cap (SPEC_S1 1: every amplitude is exact in f64 through frame 13).
;;   262144: budget_work3 that holds every site (64^3); fine needs at least that.
;;   256 rows, shift 5: the ledger's size and its 32-byte row (SPEC.md 6).
;;   52: bytes a mark record (SPEC.md 7: 9 f32, angle f32, 4 bytes rgba, tag u32, 4 bytes).
;;   kind 5 (Box) a fine site, kind 7 (Sphere) the holon; tag 1 and flags 1 | state3 << 1 the holon.
;;   255, 255.0: a full colour byte; alpha = trunc(min(sqrt rho, 1.0) * 255.0).
;;   0xcbf29ce484222325, 0x100000001b3: FNV-1a 64's offset basis and prime (SPEC.md 7).
;; =====================================================================================================
;; Header: t3 i64 @128, state3 i32 @136, bank_t3 i64 @144, cpp3 f64 @152, mark_count3 i32 @160,
;; budget_marks3 i32 @164, budget_work3 i32 @168; ledger_count i32 @60.

;; w3_set_view(cpp) (export): the screen's view, half-cells per device pixel (SPEC_S1 4; referee
;; `Kernel3::set_view`). The screen's view, not the holon's.
;;   cpp: half-cells per device pixel; 1.0 or less wants fine.
;; Writes header cpp3 @152. The switch itself waits for the next w3_frame.
(func $w3_set_view (export "w3_set_view") (param $cpp f64)
  (f64.store offset=152 (i32.const 0) (local.get $cpp)))   ;; cpp3

;; w3_set_budget(marks, work) (export): the draw budget (SPEC_S1 4; referee `Kernel3::set_budget`).
;;   marks: how many mark records may be written, the holon's included. work: how many sites may be
;;      stepped; fine needs 262144.
;; Writes header budget_marks3 @164, budget_work3 @168.
(func $w3_set_budget (export "w3_set_budget") (param $marks i32) (param $work i32)
  (i32.store offset=164 (i32.const 0) (local.get $marks))   ;; budget_marks3
  (i32.store offset=168 (i32.const 0) (local.get $work)))   ;; budget_work3

;; $w3_allocate -> i32: 1 (fine) iff cpp3 <= 1.0 and budget_work3 >= 262144, else 0 (coarse)
;; (SPEC_S1 4; referee `Kernel3::allocate`). Acuity: how many half-cells a pixel holds decides
;; whether the walk is drawn or its totals.
;; Reads header cpp3 @152, budget_work3 @168.
;; 1 iff cpp3 <= 1.0 and budget_work3 >= 262144
(func $w3_allocate (result i32)
  (i32.and
    (f64.le (f64.load offset=152 (i32.const 0)) (f64.const 1))
    (i32.ge_s (i32.load offset=168 (i32.const 0)) (i32.const 262144))))

;; $w3_post(dir, quantity): one ledger row (t = t3, tier = 1, dir, quantity, price = cpp3), as S0's
;; ledger post (SPEC.md 6) with tier 1 (SPEC_S1 4; referee `Kernel3::post`). Stops at 256 rows.
;;   dir: 1 coarsen, 2 refine. quantity: the norm moved, no unit.
;; Reads header ledger_count @60, t3 @128, cpp3 @152.  Writes LEDGER row ledger_count; then
;; ledger_count + 1, stored last.
;; ledger row (t = t3, tier = 1, dir, quantity, price = cpp3); stops at 256 rows
(func $w3_post (param $dir i32) (param $quantity f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))   ;; ledger_count
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  ;; row = LEDGER + 32 c
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=128 (i32.const 0)))   ;; row t = t3
  (i32.store offset=8 (local.get $row) (i32.const 1))                         ;; row tier = 1
  (i32.store offset=12 (local.get $row) (local.get $dir))                     ;; row dir
  (f64.store offset=16 (local.get $row) (local.get $quantity))                ;; row quantity
  (f64.store offset=24 (local.get $row) (f64.load offset=152 (i32.const 0)))  ;; row price = cpp3
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1)))) ;; ledger_count

;; $w3_coarsen: hand the walk up as one holon (SPEC_S1 4; referee `Kernel3::coarsen`). q is the norm
;; taken first; CELLS3 is copied to BANK3 and zeroed (a coarse holon carries no cells);
;; bank_t3 <- t3; state3 <- 1; then the ledger row (dir 1, q).
;; Reads CELLS3, header t3.  Writes BANK3, CELLS3, header bank_t3 @144, state3 @136, a ledger row.
;; Must not break: q is read before the cells are banked and zeroed; the row is posted (plant
;; coarsen_unposted, gate J5).
(func $w3_coarsen
  (local $q f64)
  (local.set $q (call $w3_norm_fine))
  (call $w3_copy (global.get $BANK3) (global.get $CELLS3))
  (call $w3_zero (global.get $CELLS3))
  (i64.store offset=144 (i32.const 0) (i64.load offset=128 (i32.const 0)))   ;; bank_t3 = t3
  (i32.store offset=136 (i32.const 0) (i32.const 1))                         ;; state3 = 1 (coarse)
  (call $w3_post (i32.const 1) (local.get $q)))

;; $w3_refine: take the holon back down to its sites (SPEC_S1 4, SPEC_S1P 3; referee
;; `Kernel3::refine`). target <- t3; copy BANK3 to CELLS3; t3 <- bank_t3; $w3_step until t3 = target;
;; state3 <- 0; then the ledger row (dir 2, the norm after the replay).
;; Reads BANK3, header t3 and bank_t3.  Writes CELLS3, SCRATCH3, header t3, state3, a ledger row.
;; Must not break: the bank is restored before the replay (plant bank_not_restored, gate J5); the
;; replay's frame order comes from t3 inside $w3_step (plant replay_by_count, gate Q6).
(func $w3_refine
  (local $target i64)
  (local.set $target (i64.load offset=128 (i32.const 0)))   ;; target = t3
  ;; the bank back into the cells, and t3 back to the frame it was banked at
  (call $w3_copy (global.get $CELLS3) (global.get $BANK3))
  (i64.store offset=128 (i32.const 0) (i64.load offset=144 (i32.const 0)))
  (block $done
    ;; one pass replays one frame; tested at the top, so a refine at the banked frame replays none
    (loop $again
      (br_if $done (i64.ge_u (i64.load offset=128 (i32.const 0)) (local.get $target)))
      (call $w3_step)
      (br $again)))
  ;; state3 = 0 (fine), then the row
  (i32.store offset=136 (i32.const 0) (i32.const 0))
  (call $w3_post (i32.const 2) (call $w3_norm_fine)))

;; w3_t -> i64 (export): t3, the frames taken (SPEC_S1 4; referee `Kernel3::t`). Reads header @128.
(func $w3_t (export "w3_t") (result i64)
  (i64.load offset=128 (i32.const 0)))

;; w3_norm -> f64 (export): norm3, fine from the cells, coarse 1.0 (the holon keeps its total)
;; (SPEC_S1 2 and 4; referee `Kernel3::norm`). Reads header state3 @136; CELLS3 when fine.
(func $w3_norm (export "w3_norm") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (call $w3_norm_fine))
    (else (f64.const 1))))

;; w3_m2(axis) -> f64 (export): m2 along one axis, half-cells squared (SPEC_S1 2 and 4, SPEC_S1P 2;
;; referee `Kernel3::m2`). Fine: $w3_m2_fine(axis). Coarse: the coarse law, the same for every axis,
;; (4.0 * V) * (f64(t3) * f64(t3)), with V = V3 when cycle3 = 0 and VP when cycle3 = 1.
;;   axis: 0, 1, 2 for x, y, z.
;; Reads header state3 @136, t3 @128, cycle3 @176; CELLS3 when fine.
;; Must not break: the grouping (4.0 * V) first, then t3 squared, then their product; while cycling
;; the table read is VP's (plant coarse_reads_V3_while_cycling, gate Q1).
;; coarse m2 = (4.0 * V), or VP when cycle3 = 1 (SPEC_S1P section 2) * (f64(t3) * f64(t3)), the same for every axis
(func $w3_m2 (export "w3_m2") (param $axis i32) (result f64)
  (local $tf f64)
  (if (result f64) (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (call $w3_m2_fine (local.get $axis)))
    (else
      ;; tf = f64(t3), exact (t3 <= 13)
      (local.set $tf (f64.convert_i64_u (i64.load offset=128 (i32.const 0))))
      (f64.mul
        (f64.mul (f64.const 4.0)
          (f64.reinterpret_i64
            (select (global.get $V3P_BITS) (global.get $V3_BITS)
              (i32.eq (i32.load offset=176 (i32.const 0)) (i32.const 1)))))
        (f64.mul (local.get $tf) (local.get $tf))))))

;; w3_reach -> i32 (export): reach3 in half-cells (SPEC_S1 2 and 4; referee `Kernel3::reach`). Fine:
;; $w3_reach_fine. Coarse: 2 t3, the front of step 1: two half-cells, one cell, a frame.
;; Reads header state3 @136, t3 @128; CELLS3 when fine.
(func $w3_reach (export "w3_reach") (result i32)
  (if (result i32) (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (call $w3_reach_fine))
    (else (i32.shl (i32.wrap_i64 (i64.load offset=128 (i32.const 0))) (i32.const 1)))))

;; $w3_write_instance(px, py, pz, sx, sy, sz, ax, alpha, tag, kind, flags): one 52-byte draw record
;; at MARKS3 + 52 mark_count3, then mark_count3 + 1 (SPEC.md 7, SPEC_S1 4; the referee packs with
;; `holon_draw::Instance::pack_as`).
;;   px, py, pz: pos, half-cells from the centre. sx, sy, sz: size. ax: aux0. Each demoted to f32.
;;   alpha: the colour's fourth byte, 0..255. tag: 0 a site, 1 the holon. kind: 5 Box, 7 Sphere.
;;   flags: 0 a site; 1 | state3 << 1 the holon.
;; Writes the record: pos @0 @4 @8, size @12 @16 @20, aux @24 (aux1 @28, aux2 @32 and angle @36
;; zero), rgba @40..43 = (255, 255, 255, alpha), tag @44, kind @48, detail @49 = 0, flags @50,
;; variant @51 = 0. Then header mark_count3 @160.
;; Must not break: the record is zeroed first (six i64 and one i32: 48 + 4 = 52 bytes).
;; one 52-byte record at MARKS3 + mark_count3*52; bumps mark_count3. detail = variant = 0.
(func $w3_write_instance
  (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64)
  (param $alpha i32) (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS3) (i32.mul (i32.load offset=160 (i32.const 0)) (i32.const 52))))
  ;; zero the 52 bytes
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))    ;; pos x
  (f32.store offset=4 (local.get $p) (f32.demote_f64 (local.get $py)))    ;; pos y
  (f32.store offset=8 (local.get $p) (f32.demote_f64 (local.get $pz)))    ;; pos z
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))   ;; size x
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))   ;; size y
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))   ;; size z
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))   ;; aux0
  (i32.store8 offset=40 (local.get $p) (i32.const 255))                   ;; r
  (i32.store8 offset=41 (local.get $p) (i32.const 255))                   ;; g
  (i32.store8 offset=42 (local.get $p) (i32.const 255))                   ;; b
  (i32.store8 offset=43 (local.get $p) (local.get $alpha))                ;; a
  (i32.store offset=44 (local.get $p) (local.get $tag))                   ;; tag
  (i32.store8 offset=48 (local.get $p) (local.get $kind))                 ;; kind
  (i32.store8 offset=50 (local.get $p) (local.get $flags))                ;; flags
  (i32.store offset=160 (i32.const 0)
    (i32.add (i32.load offset=160 (i32.const 0)) (i32.const 1))))         ;; mark_count3

;; $w3_marks: the draw list for this frame (SPEC_S1 4, "Marks"; referee `Kernel3::write_marks`).
;; mark_count3 <- 0; then, fine only, one Box for each site with rho != 0.0 in ascending index while
;; mark_count3 < budget_marks3 - 1: pos = (x - 32, y - 32, z - 32), size (1, 1, 1), aux0 = rho,
;; alpha = trunc(min(sqrt rho, 1.0) * 255.0) (the amplitude's size, not its square, so the thin
;; shell of a three-axis packet stays visible; a mark is written for every rho != 0.0 whatever its
;; alpha). Coarse writes no site marks. Then the holon, always, last: a Sphere at the centre, size
;; (sqrt m2_0, sqrt m2_1, sqrt m2_2) from w3_m2, aux0 = reach, alpha 255, tag 1, flags 1 | state3 << 1.
;; Reads CELLS3, header state3, t3, budget_marks3, cycle3.  Writes MARKS3, header mark_count3.
;; Must not break: the holon is written last and alone (plant holon_first, gate J6); one slot is
;; kept for it by the budget test.
(func $w3_marks
  (local $i i32) (local $c i32) (local $rho f64)
  (local $x i32) (local $y i32) (local $z i32) (local $lo i32) (local $hi i32) (local $r i32)
  (i32.store offset=160 (i32.const 0) (i32.const 0))
  (if (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then
      ;; the fine pass visits only the box (half-width min(2 t3, 32)) in index order; the sites outside it
      ;; have rho == 0.0 and write no mark.
      (local.set $r (call $w3_box (i32.const 0)))
      (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
      (local.set $hi (call $w3_hi (local.get $r)))
      (local.set $z (local.get $lo))
      ;; three nested loops, z outer, x inner: ascending site index. Each is tested at the bottom and
      ;; runs at least once (lo <= hi); either exit test below leaves all three.
      (block $done
       (loop $zl
        (local.set $y (local.get $lo))
        (loop $yl
         (local.set $x (local.get $lo))
         (loop $next
          (local.set $i
            (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
                    (i32.shl (local.get $z) (i32.const 12))))
          ;; i < N3 holds for every site of the box, so this exit never fires on the box
          (br_if $done (i32.ge_u (local.get $i) (global.get $N3)))
          ;; the budget: stop the site marks one short of budget_marks3, leaving the holon's slot
          (br_if $done
            (i32.ge_s (i32.load offset=160 (i32.const 0))
                      (i32.sub (i32.load offset=164 (i32.const 0)) (i32.const 1))))
          (local.set $c
            (i32.add (global.get $CELLS3) (i32.shl (local.get $i) (i32.const 5))))
          ;; rho = ((u_re^2 + u_im^2) + d_re^2) + d_im^2, $w3_rho's grouping, written inline
          (local.set $rho
            (f64.add
              (f64.add
                (f64.add
                  (f64.mul (f64.load (local.get $c)) (f64.load (local.get $c)))
                  (f64.mul (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $c))))
                (f64.mul (f64.load offset=16 (local.get $c)) (f64.load offset=16 (local.get $c))))
              (f64.mul (f64.load offset=24 (local.get $c)) (f64.load offset=24 (local.get $c)))))
          (if (f64.ne (local.get $rho) (f64.const 0.0))
            (then
              ;; a Box at (x - 32, y - 32, z - 32), read back from the index: x = i and 63,
              ;; y = (i >> 6) and 63, z = i >> 12
              (call $w3_write_instance
                (f64.convert_i32_s (i32.sub (i32.and (local.get $i) (i32.const 63)) (i32.const 32)))
                (f64.convert_i32_s
                  (i32.sub (i32.and (i32.shr_u (local.get $i) (i32.const 6)) (i32.const 63)) (i32.const 32)))
                (f64.convert_i32_s (i32.sub (i32.shr_u (local.get $i) (i32.const 12)) (i32.const 32)))
                (f64.const 1.0) (f64.const 1.0) (f64.const 1.0)
                (local.get $rho)
                (i32.trunc_f64_u
                  (f64.mul (f64.min (f64.sqrt (local.get $rho)) (f64.const 1.0)) (f64.const 255.0)))
                (i32.const 0) (i32.const 5) (i32.const 0))))
          (local.set $x (i32.add (local.get $x) (i32.const 1)))
          (br_if $next (i32.le_u (local.get $x) (local.get $hi))))
         (local.set $y (i32.add (local.get $y) (i32.const 1)))
         (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
        (local.set $z (i32.add (local.get $z) (i32.const 1)))
        (br_if $zl (i32.le_u (local.get $z) (local.get $hi)))))))
  ;; the holon, always, last: kind 7 (Sphere), tag 1, flags = 1 | state3 << 1
  (call $w3_write_instance
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.sqrt (call $w3_m2 (i32.const 0)))
    (f64.sqrt (call $w3_m2 (i32.const 1)))
    (f64.sqrt (call $w3_m2 (i32.const 2)))
    (f64.convert_i32_s (call $w3_reach))
    (i32.const 255)
    (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=136 (i32.const 0)) (i32.const 1)))))

;; w3_frame(n) -> i32 (export): advance the walk n frames and draw once (SPEC_S1 4; referee
;; `Kernel3::frame`). 1. The transition, as S0's frame: fine and not allocated -> $w3_coarsen;
;; coarse and allocated -> $w3_refine. 2. n <- min(n, 13 - t3), never negative. 3. Fine: $w3_step
;; n times; coarse: t3 <- t3 + n. 4. $w3_marks.
;;   n: frames asked for; negative counts as 0.
;; Result: mark_count3.  Reads and writes the header, CELLS3, BANK3, MARKS3, the ledger.
;; Must not break: the transition before the frames, the marks after.
(func $w3_frame (export "w3_frame") (param $n i32) (result i32)
  (local $rem i64) (local $n64 i64) (local $k i32)
  ;; 1. transition
  (if (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (if (i32.eqz (call $w3_allocate)) (then (call $w3_coarsen))))
    (else (if (call $w3_allocate) (then (call $w3_refine)))))
  ;; 2. n64 = n, at most 13 - t3 (the tier's cap), at least 0
  (local.set $rem (i64.sub (i64.const 13) (i64.load offset=128 (i32.const 0))))
  (local.set $n64 (i64.extend_i32_s (local.get $n)))
  (if (i64.gt_s (local.get $n64) (local.get $rem)) (then (local.set $n64 (local.get $rem))))
  (if (i64.lt_s (local.get $n64) (i64.const 0)) (then (local.set $n64 (i64.const 0))))
  ;; 3. the frames
  (if (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then
      (local.set $k (i32.wrap_i64 (local.get $n64)))
      ;; fine: one pass is one frame; tested at the top
      (block $done
        (loop $again
          (br_if $done (i32.eqz (local.get $k)))
          (call $w3_step)
          (local.set $k (i32.sub (local.get $k) (i32.const 1)))
          (br $again))))
    (else
      ;; coarse: the frames are counted, not stepped
      (i64.store offset=128 (i32.const 0)
        (i64.add (i64.load offset=128 (i32.const 0)) (local.get $n64)))))
  ;; 4. the draw list
  (call $w3_marks)
  (i32.load offset=160 (i32.const 0)))

;; w3_marks_digest -> i64 (export): FNV-1a 64 (SPEC.md 7) over MARKS3 [0, 52 mark_count3), byte by
;; byte (SPEC_S1 4; referee `Kernel3::marks_digest`). Reads MARKS3, header mark_count3 @160.
;; FNV-1a 64-bit over MARKS3 [0, mark_count3 * 52)
(func $w3_marks_digest (export "w3_marks_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS3))
  (local.set $end
    (i32.add (global.get $MARKS3) (i32.mul (i32.load offset=160 (i32.const 0)) (i32.const 52))))
  ;; one pass folds one byte: h <- (h xor byte) * prime; tested at the top
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))
