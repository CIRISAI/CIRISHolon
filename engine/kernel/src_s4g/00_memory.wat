;; =====================================================================================================
;; 00_memory.wat -- tier S4g, S4w's map and the regions of the electrons' lag behind it.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of kernel_s4g.wasm (briefs/LAG.md, B1): one global a region of 97b_wide4.wat, 97l_squares4.wat and
;;   97g_lag4.wat. It is src_s4w/00_memory.wat with the pages 12,710 for 12,699 and the six regions at its end. Every
;;   name and number of S4w's map stands as it is there.
;;
;; WHAT DIFFERS FROM S4L'S MAP (src_s4l/00_memory.wat).
;;   Three waters stand in aug-cc-pVTZ, 276 functions, where S4l has room for two. The limits go from 184 functions to
;;   276, from 179 empty orbitals to 271, from 70 shells to 93 and from 1,536 columns to 2,048. The blocks of rows go
;;   from 1,250 to 2,193, the numbers of the rows from 420,000 to 905,000, and the pages from 5,664 to 12,699.
;;   The names, their order and every layout are S4l's. The regions up to $BL4B stand where S4l has them. From $MAP4B
;;   on each starts on a multiple of 64 behind the one before.
;;
;; WHY IT EXISTS. The fragments find their memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/DEEP.md, B1; engine/kernel/briefs/LIMIT.md, B1 to B5, for the layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs at this tier's limits; its head gives every region's layout.
;;
;; MEMORY IT OWNS.
;;   0x7000000 to 0x319A9F40, 714,776,384 bytes at the limits, and the names under them that S3, S3c and S4 read.
;;   Those five stand where kernel.wasm has them, and S3's header fields sit at address 0 as src/00_memory.wat lists
;;   them:
;;   $LEDGER 0x10000, 256 x 32 bytes; $NUC3 0x1E20000, 384; $MARKS3N 0x1E20400, 2 x 52; $SET3 0x1E21000, 64; $CURVE4
;;   0x1E30000, 16,384; $EXP4 0x1E34000, 2,112. The bytes between are unused and kept.
;;   Each region has the length that it has at the limits, and a smaller solve takes the front of it. The letters: n
;;   functions, st is n rounded up to even, n4 to a multiple of four; w = row(n), a padded triangle, at the most
;;   38,364 numbers; o filled and v empty orbitals; nk columns, nk4 and v4 rounded up to a multiple of four.
;;
;; CALLS. none. CALLED BY. 97b_wide4.wat, 97l_squares4.wat, 97w_third4.wat. EXPORTS. memory.
;; CERTIFIED. engine/kernel/S4W_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one, and none reaches the memory's end.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; 12,710 pages, the least that hold the last region.
(memory (export "memory") 12710 12710)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; The limits: nuclei of a side; functions; filled orbitals; empty ones; shells, as S4b has them; columns; columns of
;; the density's own factor.
(global $SIDELIM4B i32 (i32.const 10))
(global $FUNLIM4B  i32 (i32.const 276))
(global $FILLIM4B  i32 (i32.const 12))
(global $VOIDLIM4B i32 (i32.const 271))
(global $SHLLIM4B  i32 (i32.const 93))
(global $COLLIM4L  i32 (i32.const 2048))
(global $ROOTLIM4L i32 (i32.const 32))

;; $H4B 4,096 bytes, the header.
;;   The readings, 0 after an init: atoms i32 @0, electrons @4, functions @8, solves @12, refusals @16, why @20; the
;;   last solve's steps of the mean field @24, and 0 @28; the last call's @32 @36; repulsion f64 @40, resid @48,
;;   dipole 3 f64 @56, trace @80, arm 2 f64 @88, slope 2 f64 @104, charge @120, response 7 f64 @128, alpha 3 f64 @184,
;;   third @208; the energy of each solve of the last call 7 f64 @216; level 7 x 4 f64 @288, a solve by the mean field
;;   and by second order, then two 0.
;;   What b_basis and b_reach set, which an init keeps: the space i32 @512, the reach @516.
;;   What an init takes away: the field F and G, 6 f64 @528; the bytes of stages 0 to 7, 8 i32 @576; the nuclei of
;;   each side 3 i32 @612; l_part's twelve f64 @800; the columns kept i32 @896, the members looked at @900, the sides
;;   whose functions the columns stand for @904, 0 for none; which part of a three is in hand @908, from 1, 0 for
;;   none; the last solve's columns and members, as l_squares reads them, @912 @916.
;;   The solve in hand: nuclei i32 @640, shells @644, n @648, st @652, n4 @656, w @660, the frozen @664, o @668, v
;;   @672, blocks @680, each side's functions 3 i32 @684.
;;   What it leaves: level 4 f64 @704, functions i32 @736, steps 2 i32 @740, repulsion f64 @752, resid @760, dipole 3
;;   f64 @768, trace @792; its last byte is before @800.
(global $H4B     i32 (i32.const 0x7000000))
;; $NUC4B 960 bytes, three sides of ten nuclei of 32: x, y, z f64 @0 @8 @16 in bohr, the charge i32 @24.
;; $IN4B 960 bytes, the nuclei of the solve in hand, 32 each: x, y, z f64 @0 @8 @16, the charge that its functions
;;   belong to i32 @24, the charge that it has @28.
;; $SHL4B 1,488 bytes, 93 shells of 16: the nucleus's address i32 @0, its shell's row of $TAB4B @4, the first function
;;   @8, the address of its numbers in $BASE4B @12.
(global $NUC4B   i32 (i32.const 0x7001000))
(global $IN4B    i32 (i32.const 0x70013C0))
(global $SHL4B   i32 (i32.const 0x7001780))
;; $TAB4B 28,666 bytes, 98b_table4l.wat's: @0 the declared numbers, 154 f64; @0x4D0 the start's electrons, two f64 a
;;   shell; @0x740 the factors of a component's terms, three f64 each; @0x8C0 the shells, four i32 each: the order,
;;   the functions along the radius, the Gaussians, the first number; @0xB30 the shells of a space's element, two i32:
;;   the first, how many; @0xB60 the kinds, six i32 each: the order, the Hermite places, the functions, the
;;   coefficients, the first of its counts, the first of its places; then bytes: @0xCC8 a kind's two orders and
;;   functions along the radius, @0xD10 the terms of a component, @0xD20 their powers, nine a component, @0xDB0 the
;;   powers of a Hermite place, three each; then i16: @0x1310 a place's step, four each, @0x2150 the place of a sum of
;;   powers, 84 rows of 84; then bytes: @0x5870 counts, @0x5940 places.
(global $TAB4B   i32 (i32.const 0x7002000))
;; $BOYS4B stage 0, 118,120 bytes: 769 knots of nineteen f64, F_0 to F_18 at T = knot / 16; then $BASE4B, 154 f64: a
;;   shell's exponents and coefficients, shell after shell.
(global $BOYS4B  i32 (i32.const 0x7009000))
(global $BASE4B  i32 (i32.const 0x7025898))

;; The index lists, laid by an init from $TAB4B.
;; $PLAIN4B 1,616 bytes, the 202 Hermite places whose step has one term, and $TWICE4B 2,016, the 252 whose step has
;;   two, 8 bytes each, the lower order first: sixteen times the place i16 @0, the one a step lower @2 and the one two
;;   steps lower @4, sixteen times the axis i8 @6, sixteen times the factor @7. $UPTO4B 104: the bytes of either list
;;   up to order 0 to 12, two i32 an order.
;; $HOP4B 1,798,440 bytes: for a first pair of order 0 to 6 and a kind of the second, a row a Hermite place of the
;;   first: sixteen times the place of the sum of the powers, i16, a coefficient of the second each. $HOPAT4B 420:
;;   where each starts, fifteen i32 an order.
(global $PLAIN4B i32 (i32.const 0x7025D80))
(global $TWICE4B i32 (i32.const 0x7026400))
(global $UPTO4B  i32 (i32.const 0x7026C00))
(global $HOPAT4B i32 (i32.const 0x7026C80))
(global $HOP4B   i32 (i32.const 0x7026E40))

;; The pairs of shells.
;; $MANY4B 3,904 bytes: 975 i32, how many pairs have a kind and a count of rows, then where the next of them goes.
;; $BL4B 70,176 bytes, 2,193 blocks of 32: the kind's row of $TAB4B i32 @0, the rows @4, the address of the first @8,
;;   the bytes of a row @12, its two pairs @16 @20: the first shell's address in the low half and the second's in the
;;   high, each less $SHL4B, or -1 for none.
;; $MAP4B 859,656 bytes, 392 a block: the place of each function in a padded triangle, i32, two lanes a function, or
;;   -1.
;; $ROWS4B stage 1, 7,240,000 bytes at the most: the rows, two side by side, one a lane: p, the centre's x, y and z,
;;   then the coefficients, 16 bytes from one to the next. Three waters of aug-cc-pVTZ on one spot take 4,728,240.
(global $MANY4B  i32 (i32.const 0x71DDF80))
(global $BL4B    i32 (i32.const 0x71DEEC0))
(global $MAP4B   i32 (i32.const 0x71F0100))
(global $ROWS4B  i32 (i32.const 0x72C1F40))

;; The integrals over the functions, in hartree and bohr.
;; $ONE4B stage 2, 2,762,208 bytes: nine triangles of w f64: overlap, kinetic energy, attraction, x, y, z, xx, yy, zz.
;; $CORE4B 306,912: the one-electron numbers with the field in them.
(global $ONE4B   i32 (i32.const 0x79A9880))
(global $CORE4B  i32 (i32.const 0x7C4BE80))

;; The mean field.
;; $FOCK4B 306,912 bytes: its matrix, w f64. $DP4B 306,912: the density, a pair of two functions twice.
;; $KIN4B 920,736: each side's density alone, w f64 a side. $RING4B 2,455,296: eight matrices of w.
;; $LOW4B, $D4B, $PC4B, $PH4B, $PQ4B, $PM4B 609,408 each: the overlap's factor by panels; the density, n rows of st;
;;   four squares by panels. $MISS4B 4,875,264: eight residuals by panels.
;; $ORB4B stage 4, 609,408: n rows of st f64, an orbital a row. $A4B 609,408: the matrix that turns to its diagonal.
;; $EPS4B stage 6, 2,208: the levels.
(global $FOCK4B  i32 (i32.const 0x7C96D80))
(global $DP4B    i32 (i32.const 0x7CE1C80))
(global $KIN4B   i32 (i32.const 0x7D2CB80))
(global $RING4B  i32 (i32.const 0x7E0D840))
(global $LOW4B   i32 (i32.const 0x8064F40))
(global $D4B     i32 (i32.const 0x80F9BC0))
(global $PC4B    i32 (i32.const 0x818E840))
(global $PH4B    i32 (i32.const 0x82234C0))
(global $PQ4B    i32 (i32.const 0x82B8140))
(global $PM4B    i32 (i32.const 0x834CDC0))
(global $MISS4B  i32 (i32.const 0x83E1A40))
(global $ORB4B   i32 (i32.const 0x8887E40))
(global $A4B     i32 (i32.const 0x891CAC0))
(global $EPS4B   i32 (i32.const 0x89B1740))

;; Scratch. Nothing here outlives the call that writes it.
;; $R4B 14,560: two sets of the 455 Hermite integrals, two lanes each. $X4B 65,856: 4,116 sums of two lanes, by
;; Hermite place and function. $ACC4B 38,416: 2,401 integrals of two lanes. $E4B 5,760: the Hermite numbers, three
;; axes of twenty-four rows of ten. $U4B 2,304: twelve rows of twenty-four sums of an axis. $SUM4B 3,136: eight rows
;; of 49 numbers. $GEO4B 17,144: 2,143 coefficients. $F4B 208: the Boys function at thirteen orders, two lanes each.
;; $DIST4B 48: a distance, three places of two lanes. $FACT4B 192: 0 to 11, two lanes each.
;; $GRAM4B 512: the residuals' products, 8 x 8. $L4B 512, $DV4B, $Y4B and $C4B 64 each: their factor, scales, the
;; forward solution and the weights. $EN4B 88: eleven energies. $LV4B 288: a call's levels 7 x 4 f64, then its
;; energies. $LINE4B 2,208: a row of st.
(global $R4B     i32 (i32.const 0x89B2000))
(global $X4B     i32 (i32.const 0x89B5900))
(global $ACC4B   i32 (i32.const 0x89C5A40))
(global $E4B     i32 (i32.const 0x89CF080))
(global $U4B     i32 (i32.const 0x89D0700))
(global $SUM4B   i32 (i32.const 0x89D1000))
(global $GEO4B   i32 (i32.const 0x89D1C40))
(global $F4B     i32 (i32.const 0x89D5F40))
(global $DIST4B  i32 (i32.const 0x89D6040))
(global $FACT4B  i32 (i32.const 0x89D6080))
(global $GRAM4B  i32 (i32.const 0x89D6140))
(global $L4B     i32 (i32.const 0x89D6340))
(global $DV4B    i32 (i32.const 0x89D6540))
(global $Y4B     i32 (i32.const 0x89D6580))
(global $C4B     i32 (i32.const 0x89D65C0))
(global $EN4B    i32 (i32.const 0x89D6600))
(global $LV4B    i32 (i32.const 0x89D6680))
(global $LINE4B  i32 (i32.const 0x89D67C0))

;; The squares, 97l_squares4.wat's.
;; $ZERO4L 2,224 bytes: zeros, the row that stands behind the last of an odd count of functions.
;; $LIST4L and $PICK4L 784 each: up to 49 functions of a pair of shells, those looked at and those picked, 16 bytes
;;   each: the function's coefficients i32 @0, the bytes from a row's first coefficient to its own @4, the bytes from
;;   the kind's first place to its own @8, sixteen times the function in the low half and its place in a padded
;;   triangle in the high @12.
;; $SIFT4L 19,600: the block of a pair of shells with itself, 49 rows of 50 f64. $LEFT4L 400: its diagonal.
;; $BACK4L 819,200: the columns' numbers at the members' places, a row of 50 f64 a column. $FORE4L 819,200: the
;;   weights of the columns, 2,048 f64 a member.
;; $DIAG4L 306,912: the diagonal d, w f64.
;; $ROOT4L 70,656: the density's own factor R, by panels, up to 32 columns; at second order the filled orbitals.
;;   $HALF4L 70,656: a column times it, by panels. $MANY4L 1,695,744: 24 of those side by side, a function a column by
;;   panels. $SIDE4L 192: 24 numbers, the density on each column.
;; $PUSH4L 1,841,472: what the electrons of each part of a three but the last add to its settled matrix, six triangles
;;   of w f64, in the order A, B, C, AB, AC, BC.
;; $STEP4L stage 7, 53,477,376: b_ia, a filled orbital after another, nk4 rows of v4 f64 by panels.
;; $COL4L stage 3, 628,555,776: the columns, nk rows of w f64. It ends at 0x319A9F40.
(global $ZERO4L  i32 (i32.const 0x89D7080))
(global $LIST4L  i32 (i32.const 0x89D7940))
(global $PICK4L  i32 (i32.const 0x89D7C80))
(global $SIFT4L  i32 (i32.const 0x89D7FC0))
(global $LEFT4L  i32 (i32.const 0x89DCC80))
(global $BACK4L  i32 (i32.const 0x89DCE40))
(global $FORE4L  i32 (i32.const 0x8AA4E40))
(global $DIAG4L  i32 (i32.const 0x8B6CE40))
(global $ROOT4L  i32 (i32.const 0x8BB7D40))
(global $HALF4L  i32 (i32.const 0x8BC9140))
(global $MANY4L  i32 (i32.const 0x8BDA540))
(global $SIDE4L  i32 (i32.const 0x8D78540))
(global $PUSH4L  i32 (i32.const 0x8D78600))
(global $STEP4L  i32 (i32.const 0x8F39F40))
(global $COL4L   i32 (i32.const 0xC239F40))

;; The electrons' lag, 97g_lag4.wat's (briefs/LAG.md, B1 and B2). Behind $COL4L's end, 0x319A9F40.
;; $G4G 4,096 bytes, the head. No init clears it.
;;   The step's k i32 @0, 0 for 7; the nuclei of the last g_lag @4; the last call's solves @8; the kept functions
;;   @12, filled orbitals @16 and nuclei @20; det f64 @24; the kinds' masses, hydrogen's and oxygen's, 2 f64 @32, not
;;   over 0 for the count's; body 3 f64 @48; the bytes of stages 0, 1 and 2, 3 i32 @72; the last slope's square f64
;;   @88; each nucleus's function charge 30 i32 @96; one 30 f64 @256; part 90 f64 @512; the kept places, x, y and z
;;   of a nucleus, 90 f64 @1280.
;;   Scratch: the places that a move takes, as they stood, 30 f64 @2048; part in the making 90 f64 @2304; the
;;   charges in the making 32 i32 @3040; body in the making 3 f64 @3168.
;; $GKEPT4G 33,120 bytes, stage 1: the kept filled orbitals, 15 rows of 276 f64 at the most, a row n numbers.
;; $GS4G 609,408 bytes, stage 0: the overlap of the kept places' functions with the standing places', n rows of n.
;; $GX4G 33,120 bytes: the overlap times the standing filled orbitals, n rows of full.
;; $GM4G 1,800 bytes, stage 2: the filled orbitals' overlap, full rows of full.
;; $GT4G 600 bytes: the powers' table of a pair of Gaussians, three axes of five rows of five f64. It ends at
;;   0x31A52A58.
(global $G4G     i32 (i32.const 0x319AA000))
(global $GKEPT4G i32 (i32.const 0x319AB000))
(global $GS4G    i32 (i32.const 0x319B4000))
(global $GX4G    i32 (i32.const 0x31A49000))
(global $GM4G    i32 (i32.const 0x31A52000))
(global $GT4G    i32 (i32.const 0x31A52800))
