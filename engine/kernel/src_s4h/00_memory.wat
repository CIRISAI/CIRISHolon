;; =====================================================================================================
;; 00_memory.wat -- tier S4h, where the shapes, their integrals and the squares of the next space stand.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of kernel_s4h.wasm (briefs/NEXT.md, B1): one global a region of 97b_wide4.wat and 97l_squares4.wat.
;;
;; WHAT DIFFERS FROM S4L'S MAP (src_s4l/00_memory.wat).
;;   Out: $PUSH4L, for no call solves the parts of a three.
;;   Changed: every size. Two waters stand in aug-cc-pVQZ: two sides, 344 functions, 339 empty orbitals, 96 shells,
;;   2,560 columns. A g shell gives a pair of shells up to 81 functions on 165 places. The Hermite places go to 969,
;;   a pair's powers to 35 an axis, and a knot has 23 numbers.
;;   $TAB4B stands where S4l has it. Every region after it starts on a multiple of 64 behind the one before. The
;;   names, their order and the layouts are S4l's where nothing else is said.
;;
;; WHY IT EXISTS. The two fragments find their memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/NEXT.md, B1 to B5; engine/kernel/briefs/LIMIT.md, B1 to B5, for the layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs within `S4H`; its head gives every region's layout.
;;
;; MEMORY IT OWNS.
;;   0x7000000 to 0x58BEE640, 1,371,465,280 bytes at the limits, and the names under them that S3, S3c and S4 read.
;;   Those five stand where kernel.wasm has them, and S3's header fields sit at address 0 as src/00_memory.wat lists
;;   them:
;;   $LEDGER 0x10000, 256 x 32 bytes; $NUC3 0x1E20000, 384; $MARKS3N 0x1E20400, 2 x 52; $SET3 0x1E21000, 64; $CURVE4
;;   0x1E30000, 16,384; $EXP4 0x1E34000, 2,112. The bytes between are unused and kept.
;;   Every address is under 2^31, and the text compares addresses unsigned.
;;   Each region has the length that it has at the limits, and a smaller solve takes the front of it. The letters: n
;;   functions, st is n rounded up to even, n4 to a multiple of four; w = row(n), a padded triangle, at the most
;;   59,512 numbers; o filled and v empty orbitals; nk columns, nk4 and v4 rounded up to a multiple of four.
;;
;; CALLS. none. CALLED BY. 97b_wide4.wat, 97l_squares4.wat. EXPORTS. memory.
;; CERTIFIED. engine/kernel/S4H_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one, and none reaches the memory's end.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; 22,719 pages, the least that hold the last region.
(memory (export "memory") 22719 22719)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; The limits: sides; nuclei of a side; functions; filled orbitals; empty ones; shells, 94 for two waters; columns;
;; columns of the density's own factor.
(global $SIDES4B   i32 (i32.const 2))
(global $SIDELIM4B i32 (i32.const 10))
(global $FUNLIM4B  i32 (i32.const 344))
(global $FILLIM4B  i32 (i32.const 12))
(global $VOIDLIM4B i32 (i32.const 339))
(global $SHLLIM4B  i32 (i32.const 96))
(global $COLLIM4L  i32 (i32.const 2560))
(global $ROOTLIM4L i32 (i32.const 32))

;; $H4B 4,096 bytes, the header.
;;   The readings, 0 after an init: atoms i32 @0, electrons @4, functions @8, solves @12, refusals @16, why @20; the
;;   last solve's steps of the mean field @24, and 0 @28; the last call's @32 @36; repulsion f64 @40, resid @48,
;;   dipole 3 f64 @56, trace @80, arm 2 f64 @88, slope 2 f64 @104, charge @120, response 7 f64 @128, alpha 3 f64 @184,
;;   third @208; the energy of each solve of the last call 7 f64 @216; level 7 x 4 f64 @288, a solve by the mean field
;;   and by second order, then two 0.
;;   What b_basis and b_reach set, which an init keeps: the space i32 @512, the reach @516.
;;   What an init takes away: the field F and G, 6 f64 @528; the bytes of stages 0 to 7, 8 i32 @576; the nuclei of
;;   each side 2 i32 @612; l_part's twelve f64 @800; the columns kept i32 @896, the members looked at @900, the sides
;;   whose functions the columns stand for @904, 0 for none; the last solve's columns and members, as l_squares reads
;;   them, @912 @916.
;;   The solve in hand: nuclei i32 @640, shells @644, n @648, st @652, n4 @656, w @660, the frozen @664, o @668, v
;;   @672, blocks @680, each side's functions 2 i32 @684.
;;   What it leaves: level 4 f64 @704, functions i32 @736, steps 2 i32 @740, repulsion f64 @752, resid @760, dipole 3
;;   f64 @768, trace @792; its last byte is before @800.
(global $H4B     i32 (i32.const 0x7000000))
;; $NUC4B 640 bytes, two sides of ten nuclei of 32: x, y, z f64 @0 @8 @16 in bohr, the charge i32 @24.
;; $IN4B 640 bytes, the nuclei of the solve in hand, 32 each: x, y, z f64 @0 @8 @16, the charge that its functions
;;   belong to i32 @24, the charge that it has @28.
;; $SHL4B 1,536 bytes, 96 shells of 16: the nucleus's address i32 @0, its shell's row of $TAB4B @4, the first
;;   function @8, the address of its numbers in $BASE4B @12.
(global $NUC4B   i32 (i32.const 0x7001000))
(global $IN4B    i32 (i32.const 0x7001280))
(global $SHL4B   i32 (i32.const 0x7001500))
;; $TAB4B 91,526 bytes, 98b_table4h.wat's: @0 the declared numbers, 253 f64; @0x7F0 the start's electrons, two f64 a
;;   shell; @0xC70 the factors of a component's terms, six f64 each; @0x1120 the shells, four i32 each: the order,
;;   the functions along the radius, the Gaussians, the first number; @0x15A0 the shells of a space's element, two
;;   i32: the first, how many; @0x15E0 the kinds, six i32 each: the order, the Hermite places, the functions, the
;;   coefficients, the first of its counts, the first of its places; then bytes: @0x17E0 a kind's two orders and
;;   functions along the radius, @0x1840 the terms of a component, @0x1860 their powers, eighteen a component,
;;   @0x1A30 the powers of a Hermite place, three each; then i16: @0x2590 a place's step, four each, @0x43E0 the
;;   place of a sum of powers, 165 rows of 165; then bytes: @0x118A0 counts, @0x11A70 places.
(global $TAB4B   i32 (i32.const 0x7002000))
;; $BOYS4B stage 0, 143,520 bytes: 769 knots of 23 f64, F_0 to F_22 at T = knot / 16; then $BASE4B, 253 f64: a
;;   shell's exponents and coefficients, shell after shell.
(global $BOYS4B  i32 (i32.const 0x70185C0))
(global $BASE4B  i32 (i32.const 0x703AE78))

;; The index lists, laid by an init from $TAB4B.
;; $PLAIN4B 2,912 bytes, the 364 Hermite places whose step has one term, and $TWICE4B 4,832, the 604 whose step
;;   has two, 8 bytes each, the lower order first: sixteen times the place i16 @0, the one a step lower @2 and the
;;   one two steps lower @4, sixteen times the axis i8 @6, sixteen times the factor @7. $UPTO4B 136: the bytes of
;;   either list up to order 0 to 16, two i32 an order.
;; $HOP4B 19,029,780 bytes: for a first pair of order 0 to 8 and a kind of the second, a row a Hermite place of the
;;   first: sixteen times the place of the sum of the powers, i16, a coefficient of the second each. $HOPAT4B 756:
;;   where each starts, 21 i32 an order.
(global $PLAIN4B i32 (i32.const 0x703B680))
(global $TWICE4B i32 (i32.const 0x703C200))
(global $UPTO4B  i32 (i32.const 0x703D500))
(global $HOPAT4B i32 (i32.const 0x703D5C0))
(global $HOP4B   i32 (i32.const 0x703D8C0))

;; The pairs of shells.
;; $MANY4B 6,896 bytes: 1,722 i32, 82 a kind, how many pairs have a kind and a count of rows, then where the next of
;;   them goes; and 8 bytes over.
;; $BL4B 74,816 bytes, 2,338 blocks of 32: the kind's row of $TAB4B i32 @0, the rows @4, the address of the first @8,
;;   the bytes of a row @12, its two pairs @16 @20: the first shell's address in the low half and the second's in the
;;   high, each less $SHL4B, or -1 for none.
;; $MAP4B 1,515,024 bytes, 648 a block: the place of each function in a padded triangle, i32, two lanes a function,
;;   or -1.
;; $ROWS4B stage 1, 16,000,000 bytes at the most: the rows, two side by side, one a lane: p, the centre's x, y and z,
;;   then the coefficients, 16 bytes from one to the next. Four oxygens of aug-cc-pVQZ on one spot take
;;   15,470,816, the most of any nuclei within the limits.
(global $MANY4B  i32 (i32.const 0x8263800))
(global $BL4B    i32 (i32.const 0x8265300))
(global $MAP4B   i32 (i32.const 0x8277740))
(global $ROWS4B  i32 (i32.const 0x83E9580))

;; The integrals over the functions, in hartree and bohr.
;; $ONE4B stage 2, 4,284,864 bytes: nine triangles of w f64: overlap, kinetic energy, attraction, x, y, z, xx, yy,
;;   zz.
;; $CORE4B 476,096: the one-electron numbers with the field in them.
(global $ONE4B   i32 (i32.const 0x932B980))
(global $CORE4B  i32 (i32.const 0x9741B40))

;; The mean field.
;; $FOCK4B 476,096 bytes: its matrix, w f64. $DP4B 476,096: the density, a pair of two functions twice.
;; $KIN4B 952,192: each side's density alone, w f64 a side. $RING4B 3,808,768: eight matrices of w.
;; $LOW4B, $D4B, $PC4B, $PH4B, $PQ4B, $PM4B 946,688 each: the overlap's factor by panels; the density, n rows of st;
;;   four squares by panels. $MISS4B 7,573,504: eight residuals by panels.
;; $ORB4B stage 4, 946,688: n rows of st f64, an orbital a row. $A4B 946,688: the matrix that turns to its diagonal.
;; $EPS4B stage 6, 2,752: the levels.
(global $FOCK4B  i32 (i32.const 0x97B5F00))
(global $DP4B    i32 (i32.const 0x982A2C0))
(global $KIN4B   i32 (i32.const 0x989E680))
(global $RING4B  i32 (i32.const 0x9986E00))
(global $LOW4B   i32 (i32.const 0x9D28C00))
(global $D4B     i32 (i32.const 0x9E0FE00))
(global $PC4B    i32 (i32.const 0x9EF7000))
(global $PH4B    i32 (i32.const 0x9FDE200))
(global $PQ4B    i32 (i32.const 0xA0C5400))
(global $PM4B    i32 (i32.const 0xA1AC600))
(global $MISS4B  i32 (i32.const 0xA293800))
(global $ORB4B   i32 (i32.const 0xA9CC800))
(global $A4B     i32 (i32.const 0xAAB3A00))
(global $EPS4B   i32 (i32.const 0xAB9AC00))

;; Scratch. Nothing here outlives the call that writes it.
;; $R4B 31,008: two sets of the 969 Hermite integrals, two lanes each. $X4B 213,840: 13,365 sums of two lanes, by
;; Hermite place and function. $ACC4B 104,976: 6,561 integrals of two lanes. $E4B 10,080: the Hermite numbers, three
;; axes of 35 rows of twelve. $U4B 3,360: twelve rows of 35 sums of an axis. $SUM4B 5,184: eight rows of 81 numbers.
;; $GEO4B 61,192: 7,649 coefficients. $F4B 272: the Boys function at seventeen orders, two lanes each.
;; $DIST4B 48: a distance, three places of two lanes. $FACT4B 256: 0 to 15, two lanes each.
;; $GRAM4B 512: the residuals' products, 8 x 8. $L4B 512, $DV4B, $Y4B and $C4B 64 each: their factor, scales, the
;; forward solution and the weights. $EN4B 88: eleven energies. $LV4B 288: a call's levels 7 x 4 f64, then its
;; energies. $LINE4B 2,752: a row of st.
(global $R4B     i32 (i32.const 0xAB9B6C0))
(global $X4B     i32 (i32.const 0xABA3000))
(global $ACC4B   i32 (i32.const 0xABD7380))
(global $E4B     i32 (i32.const 0xABF0DC0))
(global $U4B     i32 (i32.const 0xABF3540))
(global $SUM4B   i32 (i32.const 0xABF4280))
(global $GEO4B   i32 (i32.const 0xABF56C0))
(global $F4B     i32 (i32.const 0xAC04600))
(global $DIST4B  i32 (i32.const 0xAC04740))
(global $FACT4B  i32 (i32.const 0xAC04780))
(global $GRAM4B  i32 (i32.const 0xAC04880))
(global $L4B     i32 (i32.const 0xAC04A80))
(global $DV4B    i32 (i32.const 0xAC04C80))
(global $Y4B     i32 (i32.const 0xAC04CC0))
(global $C4B     i32 (i32.const 0xAC04D00))
(global $EN4B    i32 (i32.const 0xAC04D40))
(global $LV4B    i32 (i32.const 0xAC04DC0))
(global $LINE4B  i32 (i32.const 0xAC04F00))

;; The squares, 97l_squares4.wat's.
;; $ZERO4L 2,768 bytes: zeros, the row that stands behind the last of an odd count of functions.
;; $LIST4L and $PICK4L 1,296 each: up to 81 functions of a pair of shells, those looked at and those picked, 16 bytes
;;   each: the function's coefficients i32 @0, the bytes from a row's first coefficient to its own @4, the bytes from
;;   the kind's first place to its own @8, sixteen times the function in the low half and its place in a padded
;;   triangle in the high @12.
;; $SIFT4L 53,136: the block of a pair of shells with itself, 81 rows of 82 f64. $LEFT4L 656: its diagonal.
;; $BACK4L 1,679,360: the columns' numbers at the members' places, a row of 82 f64 a column. $FORE4L 1,658,880: the
;;   weights of the columns, 2,560 f64 a member.
;; $DIAG4L 476,096: the diagonal d, w f64.
;; $ROOT4L 88,064: the density's own factor R, by panels, up to 32 columns; at second order the filled orbitals.
;;   $HALF4L 88,064: a column times it, by panels. $MANY4L 2,113,536: 24 of those side by side, a function a column
;;   by panels. $SIDE4L 192: 24 numbers, the density on each column.
;; $STEP4L stage 7, 83,558,400: b_ia, a filled orbital after another, nk4 rows of v4 f64 by panels.
;; $COL4L stage 3, 1,218,805,760: the columns, nk rows of w f64. It ends at 0x58BEE640.
(global $ZERO4L  i32 (i32.const 0xAC059C0))
(global $LIST4L  i32 (i32.const 0xAC064C0))
(global $PICK4L  i32 (i32.const 0xAC06A00))
(global $SIFT4L  i32 (i32.const 0xAC06F40))
(global $LEFT4L  i32 (i32.const 0xAC13F00))
(global $BACK4L  i32 (i32.const 0xAC141C0))
(global $FORE4L  i32 (i32.const 0xADAE1C0))
(global $DIAG4L  i32 (i32.const 0xAF431C0))
(global $ROOT4L  i32 (i32.const 0xAFB7580))
(global $HALF4L  i32 (i32.const 0xAFCCD80))
(global $MANY4L  i32 (i32.const 0xAFE2580))
(global $SIDE4L  i32 (i32.const 0xB1E6580))
(global $STEP4L  i32 (i32.const 0xB1E6640))
(global $COL4L   i32 (i32.const 0x10196640))
