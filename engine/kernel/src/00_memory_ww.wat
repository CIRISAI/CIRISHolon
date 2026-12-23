;; =====================================================================================================
;; 00_memory_ww.wat -- tier W0 (WATER-WALK-1), the page map of its own module kernel_ww.wasm.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Where tier W0 keeps its numbers: one page for the header and the table of the beat's places, then two
;;   copies of the box, each cell's mass and momentum. The beat reads one copy and writes the other.
;;
;; WHY IT EXISTS.
;;   WATER-WALK-1 (conformance/water_observatory/WATER_WALK1_PREREG.md, section 8) forks the tier onto
;;   pages of its own (CLAUDE.md, "Kernel and referee"): 2,049 fixed pages, no import, no growth, the
;;   size read by the gates before and after a run. build.sh leaves this file and w0_waterwalk.wat out of
;;   the joined kernel (a directory that also holds 00_memory.wat), so kernel.wasm is the text it was;
;;   build_ww.sh builds kernel_ww.wasm from the two. Joining the others by digest is owed.
;;
;; LADDER AND STRAIGHT LINE.
;;   No rung. Straight line steps 1 and 2 (cells, frames, the beat of three turned frames).
;;
;; LEAN.    none found (a byte layout).
;;
;; SPEC.    WATER_WALK1_PREREG.md section 8 ("Memory").
;; REFEREE. none: no function. engine/crates/holon-kernel-ref/src/water_walk.rs reads the same layout
;;          from the host's bytes.
;;
;; MEMORY IT OWNS. Every base is an immutable i32 global. Page n begins at byte n x 0x10000.
;;   $HEADWW   0x0000, 256 bytes: the header (fields in w0_waterwalk.wat's header comment).
;;   $WRAPWW   0x0100, four tables of 136 i32 (544 bytes each): the source offsets along x, y and z and
;;             the wall flags along z, for a coordinate minus a place's component plus 3 (w0's $ww_setup).
;;   $PLACESWW 0x1000, at most 343 records of 168 bytes (57,624 bytes, to 0xF118): the arm's places.
;;   $BUFAWW   0x0010000, $BUFBWW 0x4010000: the two copies of the state, 0x4000000 bytes (1,024 pages)
;;             each: 128^3 sites x 32 bytes = 64 MiB, or 64^3 sites x 80 bytes = 20 MiB on CARRY.
;;   2 x 1,024 pages + page 0 = 2,049 pages.
;;
;; CALLS.     none.
;; CALLED BY. w0_waterwalk.wat reads these globals.
;; EXPORTS.   "memory", the whole memory, so the host writes the header, the places and the start in place
;;            and reads the state back.
;; CERTIFIED. conformance/water_observatory/water_walk1/ (gates G3, G4, G7: the memory size before and
;;            after each run, zero imports).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No base moves. The memory has the same minimum and maximum, so it never grows.
;;
;; CONSTANTS.  none beyond the bases.
;; =====================================================================================================

;; The memory: 2,049 pages of 65,536 bytes = 134,283,264 bytes, minimum and maximum equal, exported.
(memory (export "memory") 2049 2049)

(global $HEADWW   i32 (i32.const 0x0000))
(global $WRAPWW   i32 (i32.const 0x0100))
(global $PLACESWW i32 (i32.const 0x1000))
(global $BUFAWW   i32 (i32.const 0x0010000))
(global $BUFBWW   i32 (i32.const 0x4010000))
