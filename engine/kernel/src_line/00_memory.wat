;; =====================================================================================================
;; 00_memory.wat -- tier LINE (SPEC_LINE.md), forked from tier COPIES' page map; the page map of the
;; line read's own module. COPIES' map is kept byte for byte; LINE adds the LINE block at 0xC8 and two
;; header fields (lax at 28, lflag at 56) and the LOG entry's lax at 0x84 + 24 b.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The tier's memory is 464 pages. This file says where each thing lives: the header, the block table
;;   of the mark list, the read log (which copy each beat's read sat on, and its angle), the readouts,
;;   the style and paint, the box of cells holding the three copies and their mirrors, the spare box the
;;   travel writes into, and the draw records. It is forked from tier LADDER's page map
;;   (src_ladder/00_memory.wat) onto pages of its own.
;;
;; WHY IT EXISTS.
;;   One page map, so that no two fragments claim the same bytes (WAT_STYLE rule A2). G-C1 compares every
;;   region with the referee's memory image and reads the gaps between them zero.
;;
;; LADDER AND STRAIGHT LINE.
;;   The floor of the ladder's scene of the three copies (copies3.rs). Straight line steps 1, 4 and 6.
;;
;; LEAN.    none found (a byte layout).
;;
;; SPEC.    engine/kernel/SPEC_COPIES.md section 2.
;; REFEREE. engine/crates/holon-kernel-ref/src/copies.rs, the constants and `Copies::memory`.
;;
;; MEMORY IT OWNS. Every base below is an immutable i32 global.
;;   $HEADC   0x0,       64 bytes: the header, its fields in SPEC_COPIES section 2 by offset.
;;   $BLOCKS  0x40,      16 x i32: where each block of the mark list starts.
;;   $LOG     0x80,      3 x 24 bytes: per beat the read's copy (i32), four zero bytes, its cos, its sin.
;;   $OUT     0x100,     64 x f64: the readouts.
;;   $STYLE   0x400,     16 x f64. $PAINT 0x500, 8 x 4 bytes, red lowest.
;;   $CELLS   0x10000,   54,872 sites x 256 bytes: per site four reals, per real four vectors (the three
;;            copies and the three together), per vector two lanes (the thing, its mirror).
;;   $SCRATCH 0xD80000,  the same layout; the travel writes the copies' vectors.
;;   $MARKS   0x1AF0000, 41,168 x 52 bytes: holon_draw's Instance records.
;;
;; CALLS.     none.
;; CALLED BY. every fragment reads these globals.
;; EXPORTS.   "memory".
;; CERTIFIED. engine/kernel/COPIES_RESULTS.md (G-C0); gate_copies.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No base moves. The memory is 464 pages, minimum and maximum equal, and never grows.
;;
;; CONSTANTS.
;;   $L = 38 sites a side, $C = 19 the centre, $NS = 54,872 sites. A site is 256 bytes (4 reals x 4
;;   vectors x 16 bytes); a row 38 x 256 = 9,728; a plane 38 x 9,728 = 369,664. $MAXM = 41,168 records.
;; =====================================================================================================

;; The memory: 464 pages of 65,536 bytes, minimum and maximum equal, exported.
(memory (export "memory") 464 464)

(global $HEADC   i32 (i32.const 0x0))
(global $BLOCKS  i32 (i32.const 0x40))
(global $LOG     i32 (i32.const 0x80))
(global $LINEB   i32 (i32.const 0xC8))   ;; SPEC_LINE amendment 1: ln_now's cc at +0, ss at +8
(global $OUT     i32 (i32.const 0x100))
(global $STYLE   i32 (i32.const 0x400))
(global $PAINT   i32 (i32.const 0x500))
(global $CELLS   i32 (i32.const 0x10000))
(global $SCRATCH i32 (i32.const 0xD80000))
(global $MARKS   i32 (i32.const 0x1AF0000))

(global $L    i32 (i32.const 38))
(global $C    i32 (i32.const 19))
(global $NS   i32 (i32.const 54872))
(global $MAXM i32 (i32.const 41168))
