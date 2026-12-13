;; =====================================================================================================
;; 40_marks.wat -- tier S0, the marks: what the screen draws.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   After each call of frame the kernel writes a list of shapes for the screen to draw. When the view
;;   is fine, each cell that holds any of the thing gets one small square, as bright as the share it
;;   holds. When the view is coarse, each bin of cells gets one wider square from the coarse law. Last
;;   of all comes one disc for the thing itself, as wide as its front. A mark is a draw record, one
;;   instanced shape; it is not the read's marked branch.
;;
;; WHY IT EXISTS.
;;   SCAFFOLD's one rule, "the physics is the graphics" (engine/SCAFFOLD.md 0): the kernel that steps
;;   the walk also writes the exact bytes the drawing engine takes, the 52-byte Instance record of
;;   holon_draw. Gate K5 compares every mark byte with the referee's Instance::pack_as after each of the
;;   202 frames of zoom(a) and the 300 of straight(a); 46 marks at eight cells per pixel against 302
;;   fine (S0_RESULTS.md). The digest folds marks and ledger into one number the gates pin.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Light moves one cell every frame, and nothing goes faster"; the holon's disc is as wide as that
;;   front. No rung loads this kernel today: scene 1 draws from holon_closure::walk3::Walk3, and its
;;   scene1_marks (holon-draw-ladder src/scenes/frame/grid.rs) is written as the bit referee for a
;;   hand-written kernel that emits the same 52-byte records. Straight line step 1.
;;
;; LEAN.    none found (a byte format and a hash; no theorem is about them).
;;
;; SPEC.    engine/kernel/SPEC.md section 7 (marks, digest, pick); section 3 (header and regions).
;; REFEREE. engine/crates/holon-kernel-ref/src/lib.rs, `Kernel::write_marks` (with `Kernel::alpha`),
;;          `Kernel::digest`, `Kernel::pick`; the record is packed by holon_draw's `Instance::pack_as`
;;          (engine/crates/holon-draw/src/lib.rs). Bit for bit. FNV-1a is Fowler, Noll and Vo's hash.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC.md section 7).
;;   $MARKS 0x12000, 1024 x 52 bytes. Record k begins at $MARKS + 52 k. Fields, little-endian:
;;     pos f32 x 3 @0, size f32 x 3 @12, aux f32 x 3 @24, angle f32 @36, rgba u8 x 4 @40, tag u32 @44,
;;     kind u8 @48, detail u8 @49, flags u8 @50 (pin | coarse << 1), variant u8 @51.
;;     kind 1 is Quad and kind 4 is Disc (holon_draw `Kind`).
;;   Reads $CELLS (10_walk.wat's layout), $LEDGER (20_acuity.wat's rows, for the digest).
;;   Header (base 0): reads and writes mark_count @56; reads cpp @32, state @44, ledger_count @60,
;;   budget_marks @64.
;;
;; CALLS.   20_acuity.wat: $reach, $second_moment. 30_coarse.wat: $bin_mass.
;;          Globals $MARKS $CELLS $LEDGER $WIDTH $HALF.
;; CALLED BY. 20_acuity.wat: $marks (from frame).
;; EXPORTS. "digest", "pick".
;; CERTIFIED. engine/kernel/S0_RESULTS.md (K5); pins.sha256 (the digest per frame, scripts of SPEC.md
;;          10); gate.mjs; plants.sh skip_tagged (the holon mark not written; K5 red).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The marks are written in SPEC.md 7's order: the cells (or bins) left to right, then the holon,
;;   always last. Each record is zeroed whole before its fields are stored, so every byte is fixed.
;;   f64 to f32 is one demote, round to nearest. The fine shares are dr = r_re r_re + r_im r_im,
;;   dl = l_re l_re + l_im l_im, d = dr + dl, each two multiplies then one add. Untagged marks stop at
;;   budget_marks - 1, leaving room for the holon. The digest runs over the bytes in address order:
;;   marks first, then ledger.
;;
;; CONSTANTS.
;;   52            = bytes of one Instance record: 10 f32 (40 bytes) + 4 rgba bytes + a u32 tag + 4 bytes.
;;   32            = bytes of one ledger row; also the bytes of one fine cell (shift by 5).
;;   255           = the full byte: rgb are always 255, alpha is the share times 255.
;;   600           = $WIDTH - 1, the last cell index.
;;   0xcbf29ce484222325 = FNV-1a's 64-bit offset basis; 0x100000001b3 = its 64-bit prime.
;;   Kinds 1 (Quad) and 4 (Disc); flags 2 = coarse, flags 1 = pin; tag 1 = the holon, tag 0 = the rest.
;; =====================================================================================================

;; $write_instance(px, sx, sy, ax, ay, alpha, tag, kind, flags): write one record at MARKS +
;; mark_count x 52 and bump mark_count (SPEC.md 7; referee `Instance::pack_as`). Every field not named
;; is zero.
;;   px: pos.x, in cells (centred). sx, sy: size.x, size.y, in cells. ax, ay: aux.x, aux.y, the
;;       record's two carried numbers. All five f64, demoted to f32.
;;   alpha: rgba's alpha, 0..255 (rgb are 255). tag: u32. kind: u8 (1 Quad, 4 Disc). flags: u8.
;; Reads header mark_count @56. Writes one record and mark_count @56.
;; Must not break: the 52 bytes are zeroed first, then the fields; the count is stored last.
(func $write_instance (param $px f64) (param $sx f64) (param $sy f64) (param $ax f64) (param $ay f64)
                      (param $alpha i32) (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  ;; p = MARKS + mark_count x 52 (header mark_count, at byte 56)
  (local.set $p
    (i32.add (global.get $MARKS) (i32.mul (i32.load (i32.const 56)) (i32.const 52))))
  ;; zero all 52 bytes: six i64 stores (48) and one i32 store (4)
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  ;; pos.x @0, size.x @12, size.y @16, aux.x @24, aux.y @28 (pos.y, pos.z, size.z, aux.z, angle stay 0)
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))
  ;; rgba @40..43: white, with the given alpha
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (local.get $alpha))
  ;; tag @44, kind @48, flags @50 (detail @49 and variant @51 stay 0)
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  ;; mark_count + 1 (header, byte 56)
  (i32.store (i32.const 56) (i32.add (i32.load (i32.const 56)) (i32.const 1))))

;; $alpha(d) -> i32: the brightness byte of a share: alpha(d) = min(d, 1.0) times 255.0, truncated
;; toward zero to an unsigned integer (SPEC.md 7; referee `Kernel::alpha`).
;;   d: a share of the thing, >= 0.
;; Result: 0..255.
;; Must not break: min first, then times 255.0, then truncate. A NaN d traps here (min keeps the NaN
;; and the unsigned truncation of a NaN traps), where the referee's test d < 1.0 is false and gives
;; 255; S0 never passes one (SPEC.md 2: no routine returns or stores a NaN).
(func $alpha (param $d f64) (result i32)
  (i32.trunc_f64_u (f64.mul (f64.min (local.get $d) (f64.const 1.0)) (f64.const 255.0))))

;; $marks_fine: one Quad per cell that holds anything (SPEC.md 7, fine; referee
;; `Kernel::write_marks`, state 0).
;; Reads CELLS, header mark_count @56 and budget_marks @64. Writes records through $write_instance.
;; Record for cell i: pos.x = i - 300, size (1, 1), aux = (dr, dl), alpha(d), tag 0, kind 1, flags 0.
;; Must not break: cells 0 to 600 in order; the budget is tested before each cell; d = dr + dl, and a
;; cell with d = 0.0 gets no mark (the f64 not-equal test counts -0.0 as zero, as the referee's != does).
;; $i starts at 0 (locals start at zero).
(func $marks_fine
  (local $i i32) (local $c i32) (local $dr f64) (local $dl f64) (local $d f64)
  ;; one pass per cell i, 0 to 600
  (block $done
    (loop $next
      (br_if $done (i32.ge_s (local.get $i) (global.get $WIDTH)))
      ;; untagged marks stop once mark_count = budget_marks - 1
      ;;    (header mark_count at byte 56, budget_marks at byte 64; the last slot is the holon's)
      (br_if $done
        (i32.ge_s (i32.load (i32.const 56)) (i32.sub (i32.load (i32.const 64)) (i32.const 1))))
      ;; c = CELLS + 32 i, the cell's r_re
      (local.set $c
        (i32.add (global.get $CELLS) (i32.shl (local.get $i) (i32.const 5))))
      ;; dr = r_re*r_re + r_im*r_im, the right-mover's share
      (local.set $dr
        (f64.add
          (f64.mul (f64.load (local.get $c)) (f64.load (local.get $c)))
          (f64.mul (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $c)))))
      ;; dl = l_re*l_re + l_im*l_im, the left-mover's share
      (local.set $dl
        (f64.add
          (f64.mul (f64.load offset=16 (local.get $c)) (f64.load offset=16 (local.get $c)))
          (f64.mul (f64.load offset=24 (local.get $c)) (f64.load offset=24 (local.get $c)))))
      ;; d = dr + dl, the cell's share
      (local.set $d (f64.add (local.get $dr) (local.get $dl)))
      (if (f64.ne (local.get $d) (f64.const 0.0))
        (then
          (call $write_instance
            (f64.convert_i32_s (i32.sub (local.get $i) (global.get $HALF)))
            (f64.const 1.0) (f64.const 1.0)
            (local.get $dr) (local.get $dl)
            (call $alpha (local.get $d))
            (i32.const 0) (i32.const 1) (i32.const 0))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next))))

;; $marks_coarse: one Quad per bin of n cells, n = cells per pixel (SPEC.md 7, coarse; referee
;; `Kernel::write_marks`, state 1).
;; Reads header cpp @32, mark_count @56, budget_marks @64, and the coarse law's header fields through
;; $bin_mass. Writes records through $write_instance.
;; Bin from cell i0 to i1 = min(i0 + n - 1, 600), j0 = i0 - 300, j1 = i1 - 300, m = $bin_mass(j0, j1):
;; pos.x = (j0 + j1) x 0.5, size (j1 - j0 + 1, 1), aux = (m, 0), alpha(m), tag 0, kind 1, flags 2.
;; Must not break: bins left to right while i0 <= 600; the budget is tested before each bin; a bin with
;; m = 0.0 gets no mark. $i0 starts at 0 (locals start at zero).
(func $marks_coarse
  (local $n i32) (local $i0 i32) (local $i1 i32) (local $j0 i32) (local $j1 i32) (local $m f64)
  ;; n = cpp truncated toward zero (header cpp, at byte 32)
  (local.set $n (i32.trunc_f64_s (f64.load (i32.const 32))))
  ;; a bin of fewer than one cell would never advance
  (if (i32.lt_s (local.get $n) (i32.const 1)) (then (local.set $n (i32.const 1))))
  ;; one pass per bin
  (block $done
    (loop $next
      (br_if $done (i32.gt_s (local.get $i0) (i32.sub (global.get $WIDTH) (i32.const 1))))
      ;; untagged marks stop once mark_count = budget_marks - 1
      (br_if $done
        (i32.ge_s (i32.load (i32.const 56)) (i32.sub (i32.load (i32.const 64)) (i32.const 1))))
      ;; the last bin is cut at cell 600
      (local.set $i1
        (i32.add (local.get $i0) (i32.sub (local.get $n) (i32.const 1))))
      (if (i32.gt_s (local.get $i1) (i32.const 600)) (then (local.set $i1 (i32.const 600))))
      (local.set $j0 (i32.sub (local.get $i0) (global.get $HALF)))
      (local.set $j1 (i32.sub (local.get $i1) (global.get $HALF)))
      (local.set $m (call $bin_mass (local.get $j0) (local.get $j1)))
      (if (f64.ne (local.get $m) (f64.const 0.0))
        (then
          ;; pos.x = f64(j0 + j1) x 0.5, the bin's centre; size.x = j1 - j0 + 1 cells
          (call $write_instance
            (f64.mul (f64.convert_i32_s (i32.add (local.get $j0) (local.get $j1))) (f64.const 0.5))
            (f64.convert_i32_s
              (i32.add (i32.sub (local.get $j1) (local.get $j0)) (i32.const 1)))
            (f64.const 1.0)
            (local.get $m) (f64.const 0.0)
            (call $alpha (local.get $m))
            (i32.const 0) (i32.const 1) (i32.const 2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $n)))
      (br $next))))

;; $marks: write this frame's marks from the start (SPEC.md 7; referee `Kernel::write_marks`).
;; Sets mark_count to 0, writes the fine or the coarse marks by state, then the holon.
;; Reads header state @44. Writes MARKS and mark_count @56.
;; Must not break: the holon is written last, after any budget stop, so it is always present.
(func $marks
  ;; mark_count = 0 (header, byte 56)
  (i32.store (i32.const 56) (i32.const 0))
  ;; state 0 (header, byte 44): fine marks; state 1: coarse marks
  (if (i32.eqz (i32.load (i32.const 44)))
    (then (call $marks_fine))
    (else (call $marks_coarse)))
  ;; the holon, always, last: kind 4 (Disc), tag 1, flags = pin | state << 1
  ;;    pos (0, 0, 0); size.x = reach, the front; aux.x = second_moment, the spread; alpha 255.
  (call $write_instance
    (f64.const 0.0)
    (f64.convert_i32_s (call $reach)) (f64.const 0.0)
    (call $second_moment) (f64.const 0.0)
    (i32.const 255)
    (i32.const 1) (i32.const 4)
    (i32.or (i32.const 1) (i32.shl (i32.load (i32.const 44)) (i32.const 1)))))

;; digest() (export) -> i64: the marks digest, FNV-1a 64-bit over MARKS[0, mark_count*52) then
;; LEDGER[0, ledger_count*32) (SPEC.md 7; referee `Kernel::digest`). This is the FNV fold; the
;; kernel binary's own digest is a sha256.
;; Result: the hash, as i64 bits. Reads MARKS, LEDGER, header mark_count @56, ledger_count @60.
;; Must not break: one byte at a time in address order, marks first: h = (h xor byte) x prime, mod 2^64.
(func $digest (export "digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  ;; h = the offset basis
  (local.set $h (i64.const 0xcbf29ce484222325))
  ;; 1. the marks, MARKS to MARKS + mark_count x 52
  (local.set $p (global.get $MARKS))
  (local.set $end
    (i32.add (global.get $MARKS) (i32.mul (i32.load (i32.const 56)) (i32.const 52))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l1)))
  ;; 2. the ledger, LEDGER to LEDGER + ledger_count x 32 (header ledger_count, at byte 60)
  (local.set $p (global.get $LEDGER))
  (local.set $end
    (i32.add (global.get $LEDGER) (i32.mul (i32.load (i32.const 60)) (i32.const 32))))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l2)))
  (local.get $h))

;; pick(x) (export) -> i32: 1 if a point x cells from the start lies within the front, |x| <= reach,
;; else 0 (SPEC.md 7; referee `Kernel::pick`).
;;   x: a centred position in cells, f64.
(func $pick (export "pick") (param $x f64) (result i32)
  (f64.le (f64.abs (local.get $x)) (f64.convert_i32_s (call $reach))))
