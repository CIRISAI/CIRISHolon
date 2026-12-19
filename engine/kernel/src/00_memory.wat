;; =====================================================================================================
;; 00_memory.wat -- tier S0 and every tier after it, the one page map of the kernel.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The kernel's memory is one long row of bytes, cut into pages of 65,536 bytes. This file says where
;;   each thing lives: the cells of the walk, the spare copy the travel writes into, the bank a coarse
;;   view sets aside, the ledger, the draw records. Every other fragment finds its memory by a name
;;   written here, never by a bare number. It also holds the few numbers more than one fragment needs.
;;
;; WHY IT EXISTS.
;;   One page map, so that no two tiers claim the same bytes (WAT_STYLE rule A2). Each tier's SPEC adds
;;   its regions here and raises the memory size once: S0 4 pages (SPEC.md 3), S1 480 (SPEC_S1 3), S2 482
;;   (SPEC_S2 3), S3 483 (SPEC_S3 2), S4 486 (SPEC_S4 2), S1R 496 (SPEC_S1R 3), L1 497 (SPEC_L1 4), L2
;;   499 (SPEC_L2 4, pages 497 and 498), HAND-1 1786 (SPEC_HAND1 2 and amendment 1, page 1785 for its own
;;   use). The gates K6 (S0) and the later tiers' regime gates (R6, LG4, ...) read the memory size before and
;;   after a run and the import count of zero.
;;
;; LADDER AND STRAIGHT LINE.
;;   No rung of its own: it is the floor every rung's tier stands on. S0's regions carry rung 1, "space
;;   and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1), on one axis.
;;   Straight line step 1 (cells, frames). No rung's live scene loads kernel.wasm today; scene 1 draws
;;   from holon_closure::walk3::Walk3.
;;
;; LEAN.    none found (a byte layout; no theorem is about addresses).
;;
;; SPEC.    engine/kernel/SPEC.md section 3 (S0's header and regions); the "Memory added" section of
;;          SPEC_S1, SPEC_S2, SPEC_S3, SPEC_S4, SPEC_S1R, SPEC_L1, SPEC_HAND1 for the rest.
;; REFEREE. none: no function. The referee crate engine/crates/holon-kernel-ref writes the same values
;;          at the same offsets for every pinned export (SPEC.md 9).
;;
;; MEMORY IT OWNS. Every base below is an immutable i32 global. Page n begins at byte n x 0x10000.
;;   S0's header at byte 0 (SPEC.md 3), little-endian, offsets in bytes:
;;     regime @0 i32 (always 1: the instruction-set tag of SPEC.md 2), t @8 i64 (frames taken),
;;     a @16 f64 (the coin, cos theta), b @24 f64 (sqrt(1 - a a)), cpp @32 f64 (cells per device pixel),
;;     view_w @40 i32 (view width in pixels), state @44 i32 (0 fine, 1 coarse), bank_t @48 i64 (the
;;     frame the bank was taken at), mark_count @56 i32, ledger_count @60 i32, budget_marks @64 i32,
;;     budget_work @68 i32, exact_t @72 i32 (frames taken by the exact arm).
;;   S1's header fields sit at 128 to 172, S2's at 192 to 232, S3's at 256 to 288, S4's at 320 to 584,
;;   all on page 0 below $CELLS; they are listed beside each tier's globals below.
;;
;; CALLS.     none.
;; CALLED BY. every fragment reads these globals.
;; EXPORTS.   "memory", the whole memory, so the host reads marks, ledger and cells in place.
;; CERTIFIED. engine/kernel/S0_RESULTS.md (K6: zero imports, the memory size before and after);
;;          pins.sha256; the regime plants that add one host import before the memory line:
;;          plants.sh math_import (K6), plants1r.mjs math_import (R6), plants4.mjs one_math_import (A8).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No base moves and no global changes value: every SPEC, referee and pin names these offsets. The
;;   memory has the same minimum and maximum, so it never grows (no grow instruction is in the kernel).
;;   The memory line stays the first module field of this file: three plant scripts insert a host
;;   import directly before it.
;;
;; CONSTANTS.
;;   $H      = bits 0x3FE6A09E667F3BCD = 0.7071067811865476, the f64 nearest 1/sqrt 2: the start
;;             amplitude of the fine walk (SPEC.md 4, init step 2).
;;   $INV_PI = bits 0x3FD45F306DC9C883 = 0.3183098861837907, the f64 nearest 1/pi: the factor of the
;;             coarse law's cumulative (SPEC.md 5).
;;   Both are written as hex floats, which give the exact bits (WAT_STYLE C1).
;; =====================================================================================================

;; The memory: 1786 pages of 65,536 bytes = 117,047,296 bytes, minimum and maximum equal, exported.
(memory (export "memory") 1786 1786)

;; S0's lattice sizes (SPEC.md 3).
;;   $WIDTH 601 = 2 x 300 + 1 cells: the start cell and 300 on each side, so the front, at most one
;;          cell a frame for at most 300 frames, never reaches the edge.
;;   $HALF  300: the start cell's index; cell i sits at the centred coordinate j = i - 300.
;;   $XWIDTH 121 = 2 x 60 + 1 cells of the exact arm, which runs at most 60 frames.
;;   $XHALF 60: the exact arm's start cell.
(global $WIDTH   i32 (i32.const 601))
(global $HALF    i32 (i32.const 300))
(global $XWIDTH  i32 (i32.const 121))
(global $XHALF   i32 (i32.const 60))

;; S0's regions (SPEC.md 3), all on pages 0 to 2.
;;   $CELLS    0x1000,  601 x 32 bytes: per cell r_re, r_im, l_re, l_im, f64 each (the right-mover
;;             and the left-mover, real and imaginary parts).
;;   $SCRATCH  0x6000,  same layout: what the travel writes into (10_walk.wat).
;;   $BANK     0xB000,  same layout: the cells a coarse view sets aside, restored on refine.
;;   $LEDGER   0x10000, 256 x 32 bytes: per row t i64 @0, tier i32 @8, dir i32 @12, quantity f64 @16,
;;             price f64 @24 (20_acuity.wat). Shared: S1 and S1R post their rows here too.
;;   $MARKS    0x12000, 1024 x 52 bytes: one draw record (Instance) per mark (40_marks.wat, SPEC.md 7).
;;   $XCELLS   0x20000, 121 x 16 bytes: per cell r_re, r_im, l_re, l_im, i32 each (50_exact.wat).
;;   $XSCRATCH 0x21000, same layout: the exact arm's travel target.
;;   601 x 32 = 19,232 bytes fit in the 20,480 between 0x1000 and 0x6000, and between 0x6000 and 0xB000.
(global $CELLS    i32 (i32.const 0x1000))
(global $SCRATCH  i32 (i32.const 0x6000))
(global $BANK     i32 (i32.const 0xB000))
(global $LEDGER   i32 (i32.const 0x10000))
(global $MARKS    i32 (i32.const 0x12000))
(global $XCELLS   i32 (i32.const 0x20000))
(global $XSCRATCH i32 (i32.const 0x21000))

;; $H = 1/sqrt 2, bits 0x3FE6A09E667F3BCD = 0.7071067811865476 (CONSTANTS above).
(global $H f64 (f64.const 0x1.6a09e667f3bcdp-1))
;; $INV_PI = 1/pi, bits 0x3FD45F306DC9C883 = 0.3183098861837907 (CONSTANTS above).
(global $INV_PI f64 (f64.const 0x1.45f306dc9c883p-2))

;; S1, the walk on three axes (SPEC_S1 3), pages 16 to 479. Header fields (byte offsets): t3 128 i64,
;; state3 136 i32, bank_t3 144 i64, cpp3 152 f64 (half-cells per device pixel), mark_count3 160 i32,
;; budget_marks3 164 i32, budget_work3 168 i32, x3_t 172 i32.
;;   $L3 64: half-cells per axis of the periodic box. $N3 262144 = 64^3 sites. $C3 32: the centre
;;   coordinate on each axis.
;;   $CELLS3 0x0100000, $SCRATCH3 0x0900000, $BANK3 0x1100000: 64^3 x 32 bytes = 0x800000 each, per site
;;   u_re, u_im, d_re, d_im, f64 each. $MARKS3 0x1900000: 65536 x 52 bytes.
;;   $XL3 32, $XN3 32768 = 32^3: the exact arm's box. $XC3 0x1D00000, $XS3 0x1D80000: 32^3 x 16 bytes
;;   each, per site u_re, u_im, d_re, d_im, i32 each.
(global $L3       i32 (i32.const 64))
(global $N3       i32 (i32.const 262144))
(global $C3       i32 (i32.const 32))
(global $CELLS3   i32 (i32.const 0x0100000))
(global $SCRATCH3 i32 (i32.const 0x0900000))
(global $BANK3    i32 (i32.const 0x1100000))
(global $MARKS3   i32 (i32.const 0x1900000))
(global $XL3      i32 (i32.const 32))
(global $XN3      i32 (i32.const 32768))
(global $XC3      i32 (i32.const 0x1D00000))
(global $XS3      i32 (i32.const 0x1D80000))

;; S2, the links chain (SPEC_S2 3), pages 480 and 481. Header fields (byte offsets): t2 192 i64,
;; state2 200 i32, refusals2 204 i32, bank_t2 208 i64, cpp2 216 f64, mark_count2 224 i32,
;; init_kind2 228 i32, bank_e2 232 f64.
;;   $STATE2, $SCR2, $BANK2: 576 bytes each. $MARKS2: 8 x 52 bytes. $INIT2: 3 x 576 bytes, data.
;;   $OPS2: 9 x 4096 bytes, data. $PROP2: 20,736 bytes, data (generated fragment 91_table2.wat).
(global $STATE2 i32 (i32.const 0x1E00000))
(global $SCR2   i32 (i32.const 0x1E00400))
(global $BANK2  i32 (i32.const 0x1E00800))
(global $MARKS2 i32 (i32.const 0x1E00C00))
(global $INIT2  i32 (i32.const 0x1E01000))
(global $OPS2   i32 (i32.const 0x1E02000))
(global $PROP2  i32 (i32.const 0x1E10000))

;; S3, the nucleus, DECLARED: a measured table drawn while its derivation is owed (SPEC_S3 2), page
;; 482. Header fields (byte offsets): row3 256 i32, refusals3 260 i32, mark_count3n 264 i32, cpp3n 272
;; f64, t3n 280 i64, binding3 288 f64. The table lives at $NUC3 (generated fragment 96_table3n.wat).
;;   $MARKS3N: 2 x 52 bytes.
(global $NUC3    i32 (i32.const 0x1E20000))
(global $MARKS3N i32 (i32.const 0x1E20400))

;; S4, the atom (SPEC_S4 2), pages 483 to 485. Header fields (byte offsets): n4 320 i32, curve4 324 i32,
;; dt4 328 f64, m4 336, L4 344, steps4 352 i64, frame4 360 i64, framed4 368 i32, mark_count4 372,
;; live4 376, fcx..fhalf 384..408, e_kin4 416, e_pair4 424, work4 432, fine4 440 i64, skip4 448 i64,
;; trans4 456 i64, refusals4 464 i32, init_refusals4 468 i32, p0 472..488, mom_peak4 496, l0_4 504,
;; drift_peak4 512, ref_peak4 520, lo_a 528, lo_b 536, hi_a 544, hi_b 552, lo_lin 560 i32, hi_lin 564 i32,
;; dt_ref4 568, e_rel_max4 576, k_env4 584. CURVE4 and EXP4 are data (generated fragment 98_table4.wat).
;;   Per entry (SPEC_S4 2): ATOMS4 64 x 48, APAIR4 64 x 24, RELV4 64 x 24 (the bank), FLAGS4 64 x 16,
;;   POS0 64 x 24, REF4 64 x 24, TAKEN4 64 x 4, READ4 2016 x 16, CAND4 2016 x 32, ROWS4 64 x 48,
;;   ELIG4 2016 x 4, MARKS4 128 x 52. 2016 = 64 x 63 / 2, the pairs of 64 atoms.
(global $CURVE4 i32 (i32.const 0x1E30000))
(global $EXP4   i32 (i32.const 0x1E34000))
(global $ATOMS4 i32 (i32.const 0x1E35000))
(global $APAIR4 i32 (i32.const 0x1E35C00))
(global $RELV4  i32 (i32.const 0x1E36200))
(global $FLAGS4 i32 (i32.const 0x1E36800))
(global $POS0   i32 (i32.const 0x1E36C00))
(global $REF4   i32 (i32.const 0x1E37200))
(global $TAKEN4 i32 (i32.const 0x1E37800))
(global $READ4  i32 (i32.const 0x1E38000))
(global $CAND4  i32 (i32.const 0x1E40000))
(global $ROWS4  i32 (i32.const 0x1E50000))
(global $ELIG4  i32 (i32.const 0x1E51000))
(global $MARKS4 i32 (i32.const 0x1E54000))

;; S1R, the read (SPEC_S1R 3), pages 489 to 495. Header fields (byte offsets from $HEAD1R): t1r 0 i64,
;; T1r 8 i32, place1r 12 i32, state1r 16 i32, mark_count1r 20 i32, bank_t1r 24 i64, cpp1r 32 f64,
;; p_coarse1r 40 f64, flags1r 48 i32. TABLE1R is data (generated fragment a1_table1r.wat).
;;   $TABLE1R 32 x 8 bytes. $FLAV1R and $BANK1R: 4096 x 24 bytes each (a flavour vector per mode).
;;   $MARKS1R: 4097 x 52 bytes = 213,044, one per mode and the holon.
(global $HEAD1R  i32 (i32.const 0x1E90000))
(global $TABLE1R i32 (i32.const 0x1E90100))
(global $FLAV1R  i32 (i32.const 0x1E91000))
(global $BANK1R  i32 (i32.const 0x1EA9000))
(global $MARKS1R i32 (i32.const 0x1EC1000))

;; L1, the one-loop integrand (SPEC_L1 4), page 496. Header fields from $HEADL1: z 0, p 8/16/24,
;; images 32 i32, mode 36 i32, t0 40, t1 48, tol 56, nslab 64, mind 68, maxd 72, refusals 76, boxes 80 i64,
;; capped 88 i64, OUT 0x100 (8 f64), WORK 0x200..0x2000, STACK 0x2000..0x10000 (128-byte records).
;; Pages 497 and 498 are L2's ($HEADL2 below); page 1785 is HAND-1's (SPEC_HAND1_AMEND1), its base kept in
;; d0_hand1.wat.
(global $HEADL1 i32 (i32.const 0x1F00000))

;; SPEC_L2 section 4: the L2 tier (the band price on the beat). The region is 0x20000 bytes from $HEADL2 (pages 497
;; and 498). Header fields: kind 0, mask 4, offset 8, n 12, runs 16, wrapped 20, N 24, refusals 28, J 32 f64, R_IN 40 f64,
;; scan_steps 48, m_dir 52, ng_dir 56, ng_in 60, panel 64 f64, m_w 72, ng_w 76, npan 80, ndir 84, nrad 88, fold 96 f64;
;; OUT 0x100, PART 0x200, LIST 0x300, UW 0x1000, RIN 0x3000, ED/ED_W 0x7000, WORK 0x8000..0x20000.
(global $HEADL2 i32 (i32.const 0x1F10000))

;; SPEC_GOLDWORM section 5: lane GW at pages 1078 to 1205 (SPEC_TRACE's reservation is 950 to 1077). Every GW address is
;; $HEADGW plus a constant; the standalone gw.wasm carries 00_memory_gw.wat in place of this file, with $HEADGW = 0x10000.
(global $HEADGW i32 (i32.const 0x4360000))

;; SPEC_B2X: tier X2 on page 1784, its base $BASE2X = 0x6F80000 and its regions kept in c0_x2.wat (byte-identical to
;; kernel/b2x 487de2db). Page 1785 is HAND-1's (above).
