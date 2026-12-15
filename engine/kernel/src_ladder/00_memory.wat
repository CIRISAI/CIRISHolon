;; =====================================================================================================
;; 00_memory.wat -- tier LADDER, the page map of the ladder's own module.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The tier's memory is four pages of bytes. This file says where each thing lives: the header, the
;;   cells of the walk, the spare copy the travel writes into, the numbers two meeting things hold, what
;;   each read turned, the readouts, the style and paint the host may set, and the draw records. Every
;;   other fragment finds its memory by a name written here.
;;
;; WHY IT EXISTS.
;;   One page map, so that no two fragments claim the same bytes (WAT_STYLE rule A2). The gates compare
;;   the header and every region with the referee's memory image, region by region (G-L1).
;;
;; LADDER AND STRAIGHT LINE.
;;   The floor of the ladder page's four kernel scenes: what a read does, what mass is, the three copies,
;;   one read shared (docs/ladder/, drawn through holon_draw::kernel). Straight line steps 1, 3 and 6.
;;
;; LEAN.    none found (a byte layout; no theorem is about addresses).
;;
;; SPEC.    engine/kernel/SPEC_LADDER.md sections 2 (memory) and 3 (the walk's constants).
;; REFEREE. engine/crates/holon-kernel-ref/src/ladder.rs, the constants and `Ladder::memory`. Bit for bit.
;;
;; MEMORY IT OWNS. Every base below is an immutable i32 global.
;;   $HEADL   0x0,     160 bytes: the header, its fields listed in SPEC_LADDER section 2 by offset.
;;   $CELLS   0x1000,  601 x 32 bytes: per cell r_re, r_im, l_re, l_im, f64 each.
;;   $SCRATCH 0x6000,  same layout: what the travel writes into.
;;   $PAIR    0xAC00,  24 x 8 bytes: the thing's vector at 0, the partner's at 24, the nine numbers they
;;            hold between them at 48 (row the thing's axis, column the partner's), the thing's first
;;            vector at 120, the partner's first at 144, the partner that left at 168.
;;   $FLASH   0xB000,  601 x 8 bytes: what the last frame's read turned at each cell.
;;   $OUT     0xC800,  32 x 8 bytes: the readouts.
;;   $STYLE   0xD000,  16 x 8 bytes: the drawing's sizes.
;;   $PAINT   0xD100,  8 x 4 bytes: the drawing's colours, red first.
;;   $MARKS   0x10000, 2048 x 52 bytes: the draw records, holon_draw's Instance.
;;
;; CALLS.     none.
;; CALLED BY. every fragment reads these globals.
;; EXPORTS.   "memory".
;; CERTIFIED. engine/kernel/LADDER_RESULTS.md (G-L0); pins_ladder.sha256; gate_ladder.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No base moves and no constant changes its bits. The memory is four pages, minimum and maximum
;;   equal, and never grows.
;;
;; CONSTANTS.
;;   $H   = bits 0x3FE6A09E667F3BCD = 0.7071067811865476, the f64 nearest 1/sqrt 2: the base kernel's start.
;;   $C3  = bits 0x3FE279A74590331C = 0.5773502691896257, the f64 nearest 1/sqrt 3: one of three copies.
;;   $A48 = bits 0x3FC279A74590331C = 0.14433756729740643, C3 over 4, the f64 nearest 1/sqrt 48: one of
;;          the 48 cells of a spread form.
;;   $S32 = bits 0x3FEBB67AE8584CAA = 0.8660254037844386, the f64 nearest sqrt 3 / 2: the sine of a third
;;          of a turn.
;;   $NS32 = the same with its sign bit set, bits 0xBFEBB67AE8584CAA.
;;   $I0 = 150, the first cell of a start that is not the base kernel's. $W = 48, a spread form's cells.
;;   $WIDTH = 601, the cells of every walk region.
;; =====================================================================================================

;; The memory: 4 pages of 65,536 bytes, minimum and maximum equal, exported.
(memory (export "memory") 4 4)

(global $HEADL   i32 (i32.const 0x0))
(global $CELLS   i32 (i32.const 0x1000))
(global $SCRATCH i32 (i32.const 0x6000))
(global $PAIR    i32 (i32.const 0xAC00))
(global $FLASH   i32 (i32.const 0xB000))
(global $OUT     i32 (i32.const 0xC800))
(global $STYLE   i32 (i32.const 0xD000))
(global $PAINT   i32 (i32.const 0xD100))
(global $MARKS   i32 (i32.const 0x10000))

(global $WIDTH i32 (i32.const 601))
(global $I0    i32 (i32.const 150))
(global $W     i32 (i32.const 48))

(global $H    f64 (f64.const 0x1.6a09e667f3bcdp-1))
(global $C3   f64 (f64.const 0x1.279a74590331cp-1))
(global $A48  f64 (f64.const 0x1.279a74590331cp-3))
(global $S32  f64 (f64.const 0x1.bb67ae8584caap-1))
(global $NS32 f64 (f64.const -0x1.bb67ae8584caap-1))

;; =====================================================================================================
;; Scene 14 -- relational encounter.
;; Additive allocation above $PAINT (0xD100) and below $MARKS (0x10000). No existing base moves.
;;   $ENC      0xD200,  128 bytes: explicit encounter state.
;;   $ECUBE    0xD280,  192 bytes: 16 integer half-cell positions (i32 x 3 each).
;;   $ECONTACT 0xD340,   96 bytes: 6 selected contact records (hop, x, y, z; i32 x 4 each).
;;   $ELOOP    0xD3A0,   96 bytes: 2 loop descriptors (cx, cy, cz, radius, height, sign; f64 x 6 each).
;;   $ETRIG    0xD400, 1920 bytes: 15 x 128-byte pinned integer-hop trig coefficient records.
;;   $ESAMPLE  0xDC00, 3072 bytes: 8 curves x 16 endpoints x 24 bytes (2 backbones + 6 strands).
;;   $EWORDS   0xE800,  256 bytes: reserved 16-word descriptors.
;;   $ERETURN  0xE900,  256 bytes: 3 copy nodes (24 bytes each) / return diagram workspace.
;; =====================================================================================================

(global $ENC      i32 (i32.const 0xD200))
(global $ECUBE    i32 (i32.const 0xD280))
(global $ECONTACT i32 (i32.const 0xD340))
(global $ELOOP    i32 (i32.const 0xD3A0))
(global $ETRIG    i32 (i32.const 0xD400))
(global $ESAMPLE  i32 (i32.const 0xDC00))
(global $EWORDS   i32 (i32.const 0xE800))
(global $ERETURN  i32 (i32.const 0xE900))

(global $E_PI  f64 (f64.const 0x1.921fb54442d18p+1))
(global $E_TAU f64 (f64.const 0x1.921fb54442d18p+2))

;; Rust: std::f64::consts::PI / 24.0 (0x3FC0C152382D7365).
;; 6 * E_CONTACT_TURN == PI / 4 (0x3FE921FB54442D18).
(global $E_CONTACT_TURN f64 (f64.const 0x1.0c152382d7365p-3))

;; Bit h is set iff hop h is a scheduled contact.
;; PAIR_A: 1, 4, 6, 9, 11, 14 (odd_count == 1)
;; PAIR_B: 2, 3, 7, 8, 12, 13 (odd_count == 2)
(global $E_MASK_A i32 (i32.const 0x4A52))
(global $E_MASK_B i32 (i32.const 0x318C))
