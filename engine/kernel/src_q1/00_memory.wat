;; =====================================================================================================
;; 00_memory.wat -- tier Q1, the page map of kernel_q1.wasm.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The module's memory is one row of bytes, cut into pages of 65,536. This file says where each thing
;;   of tier Q1 lives: the fields that walk, the spare copy a sub-step writes into, the turn kept on
;;   every link, the links' own field, and the few words that say how far the walk has gone. S1's
;;   whole-number walk stands beside it at S1's own addresses.
;;
;; WHY IT EXISTS.
;;   One page map (WAT_STYLE rule A2). The module is this fragment, src/01_splitmix.wat and
;;   src/80_exact3.wat unchanged, and q1_charge.wat (briefs/CHARGE.md, Q1). It holds no other tier's
;;   text, so pages 1 to 463 are unused but for the words, and every address S1 names is the address
;;   kernel.wasm has. Gate G9 reads the memory size before and after and the import count of zero.
;;
;; LADDER AND STRAIGHT LINE.
;;   No rung of its own. Straight line steps 1 and 2: cells, frames, and the frame's five sub-steps.
;;
;; LEAN.    none (a byte layout; no theorem is about addresses).
;;
;; SPEC.    engine/kernel/briefs/CHARGE.md part 4, Q1 (the two tables).
;; REFEREE. none: no function. engine/crates/holon-kernel-ref/src/charge.rs holds the same things on
;;          vectors of its own.
;;
;; MEMORY IT OWNS. Every base below is an immutable i32 global. Page n begins at byte n x 0x10000.
;;   $HEADQ 0x0001000, 256 bytes, little-endian, offsets in bytes:
;;     L @0 i32 (the side, 6 to 32; 0 before the first reset), N @4 i32 (L x L x L sites),
;;     W @8 i32 (the halving sub-steps taken), RES @12 i32 (sites with a residual, as last formed),
;;     C @16 i32 (the sum of the sizes of the charges laid, in thirds), SUBS @20 i32 (sub-steps taken),
;;     REF @24 i32 (calls refused since the last reset that was done), LAST @28 i32 (the last call's
;;     code), EMAX @32 i64 (the largest size of a link's field), N3 @64 16 x i32 (each field's charge
;;     in thirds), ON @128 16 x i32 (1 when the field is laid). Bytes 40 to 63 and 192 to 255 are spare.
;;   $XC3   0x1D00000, 0x80000 bytes: S1's cells (80_exact3.wat).
;;   $XS3   0x1D80000, 0x80000 bytes: S1's target.
;;   $QX    0x1E00000, 16 fields x 0x80000 bytes: field s at $QX + s x 0x80000, 16 bytes a site,
;;          u_re @0, u_im @4, d_re @8, d_im @12, i32 each.
;;   $QXS   0x2600000, 0x80000 bytes: the scratch field, the target of each sub-step.
;;   $QK    0x2680000, 3 axes x 0x20000 bytes: axis a at $QK + a x 0x20000, one i32 a site, the quarter
;;          turns on the link from the site to its neighbour up axis a.
;;   $QE    0x26E0000, 3 axes x 0x40000 bytes: axis a at $QE + a x 0x40000, one i64 a site, the same
;;          link's field.
;;   $QEND  0x27A0000: the first byte past the fields, the turns and the ledger, where a reset stops.
;;   $QT    0x27A0000, 0x8000 bytes, on page 634: one byte a site, formed anew in every sub-step: the turns,
;;          modulo four, of the links the part from below crosses to reach the site in bits 0 and 1, and of
;;          those the part from above crosses in bits 2 and 3. It is no state: no call reads what an earlier
;;          one left there. The page's other half is spare.
;;   Site (x, y, z) has index x + L (y + L z); the arrays are packed at side L from their bases.
;;   S1's header word x3_t sits at byte 172 of page 0, as in kernel.wasm.
;;
;; CALLS.     none.
;; CALLED BY. 80_exact3.wat reads $XN3 $XC3 $XS3; q1_charge.wat reads the rest.
;; EXPORTS.   "memory", the whole memory, so the host and the gate read every array in place.
;; CERTIFIED. engine/kernel/Q1_RESULTS.md (G9: zero imports, no float instruction, 635 pages before and
;;            after); pinsq1.sha256; plantsq1.mjs (one_page_more).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No base moves: the brief, the referee's pins and the gate name these addresses. The memory has the
;;   same minimum and maximum, so it never grows. $XN3, $XC3 and $XS3 keep S1's values.
;;
;; CONSTANTS.
;;   635: 0x27A0000 / 0x10000 = 634 pages hold the state, and one more holds the links' sums.
;;   0x80000 = 32768 sites x 16 bytes; 0x20000 = 32768 x 4; 0x40000 = 32768 x 8; 0x8000 = 32768 x 1, the
;;   arrays at side 32.
;; =====================================================================================================

(memory (export "memory") 635 635)

;; S1's, at S1's values (src/00_memory.wat): the sites of its 32-cube and its two arrays
(global $XN3   i32 (i32.const 32768))
(global $XC3   i32 (i32.const 0x1D00000))
(global $XS3   i32 (i32.const 0x1D80000))

;; tier Q1's
(global $HEADQ i32 (i32.const 0x1000))
(global $QX    i32 (i32.const 0x1E00000))
(global $QXS   i32 (i32.const 0x2600000))
(global $QK    i32 (i32.const 0x2680000))
(global $QE    i32 (i32.const 0x26E0000))
(global $QEND  i32 (i32.const 0x27A0000))
(global $QT    i32 (i32.const 0x27A0000))
