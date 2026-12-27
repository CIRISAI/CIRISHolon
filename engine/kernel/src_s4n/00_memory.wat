;; =====================================================================================================
;; 00_memory.wat -- tier S4n, where the shapes, their integrals, the squares and the kept orbitals stand.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of the first half of kernel_s4n.wasm (briefs/NATURAL.md, B1): one global a region of 97b_wide4.wat,
;;   97l_squares4.wat and 97n_natural4.wat. The second half's map is 01_amps.wat.
;;
;; WHAT DIFFERS FROM S4L'S MAP (src_s4l/00_memory.wat).
;;   In: the regions whose names end in 4N, behind the last of S4l's: the density of the empty orbitals and what is
;;   formed by it. $H4B has more words, from @920 to @1255, a word at @608 and the amplitudes' at @28, @36 and @720 to
;;   @735. The pages go from 5,664 to 56,623, for 01_amps.wat's half stands behind this one.
;;   Every region of S4l's stands where it stood, with the length that it had.
;;
;; WHY IT EXISTS. The fragments find their memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/NATURAL.md, B1 to B5; engine/kernel/briefs/LIMIT.md, B1 to B5, for S4l's layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs and nat4.rs, whose heads give every region's layout.
;;
;; MEMORY IT OWNS.
;;   0x7000000 to 0xACD425C0, 2,782,143,936 bytes at the limits, and the names under them that S3, S3c and S4 read.
;;   Those five stand where kernel.wasm has them, and S3's header fields sit at address 0 as src/00_memory.wat lists
;;   them:
;;   $LEDGER 0x10000, 256 x 32 bytes; $NUC3 0x1E20000, 384; $MARKS3N 0x1E20400, 2 x 52; $SET3 0x1E21000, 64; $CURVE4
;;   0x1E30000, 16,384; $EXP4 0x1E34000, 2,112. The bytes between are unused and kept.
;;   Each region has the length that it has at the limits, and a smaller solve takes the front of it. The letters: n
;;   functions, st is n rounded up to even, n4 to a multiple of four; w = row(n), a padded triangle, at the most
;;   17,112 numbers; o filled and v empty orbitals; nk columns, nk4 and v4 rounded up to a multiple of four; k kept
;;   orbitals, m = o + k, np = m (m + 1) / 2, and sp is np rounded up to even.
;;
;; CALLS. none. CALLED BY. 97b_wide4.wat, 97l_squares4.wat, 97n_natural4.wat. EXPORTS. memory.
;; CERTIFIED. engine/kernel/S4N_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one, and none reaches the memory's end.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; 56,623 pages, the least that hold the last region of 01_amps.wat.
(memory (export "memory") 56623 56623)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; The limits: nuclei of a side; functions; filled orbitals; empty ones; shells, as S4b has them; columns; columns of
;; the density's own factor.
(global $SIDELIM4B i32 (i32.const 10))
(global $FUNLIM4B  i32 (i32.const 184))
(global $FILLIM4B  i32 (i32.const 12))
(global $VOIDLIM4B i32 (i32.const 179))
(global $SHLLIM4B  i32 (i32.const 70))
(global $COLLIM4L  i32 (i32.const 1536))
(global $ROOTLIM4L i32 (i32.const 32))

;; $H4B 4,096 bytes, the header.
;;   The readings, 0 after an init: atoms i32 @0, electrons @4, functions @8, solves @12, refusals @16, why @20; the
;;   last solve's steps of the mean field @24, and its cycles @28; the last call's @32 @36; repulsion f64 @40,
;;   resid @48, dipole 3 f64 @56, trace @80, arm 2 f64 @88, slope 2 f64 @104, charge @120, response 7 f64
;;   @128, alpha 3 f64 @184, third @208; the energy of each solve of the last call 7 f64 @216; level 7 x 4 f64 @288,
;;   a solve by the mean field, by second order, by CCSD and by CCSD(T), 0 past the reach.
;;   What b_basis, b_reach and d_bar set, which an init keeps: the space i32 @512, the reach @516, the bar on an
;;   orbital's electrons f64 @520, 0 where every empty orbital is kept.
;;   What an init takes away: the field F and G, 6 f64 @528; the bytes of stages 0 to 7, 8 i32 @576; the nuclei of
;;   each side 3 i32 @612; l_part's twelve f64 @800; the columns kept i32 @896, the members looked at @900, the sides
;;   whose functions the columns stand for @904, 0 for none; which part of a three is in hand @908, from 1, 0 for
;;   none; the last solve's columns and members, as l_squares reads them, @912 @916; 1 @608 where the last solve ran
;;   the amplitudes; d_kept's three f64 @944; d_part's twelve f64 @968; the bytes of stages 12 to 17, 6 i32 @1064.
;;   The solve in hand: nuclei i32 @640, shells @644, n @648, st @652, n4 @656, w @660, the frozen @664, o @668, v
;;   @672, blocks @680, each side's functions 3 i32 @684.
;;   What it leaves: level 4 f64 @704, functions i32 @736, steps 2 i32 @740, repulsion f64 @752, resid @760, dipole 3
;;   f64 @768, trace @792; the kept orbitals @920, the electrons left out @928 and second order in the kept ones
;;   @936, f64 each. Those three of each solve of a call stand 7 x 3 f64 @1088; the last byte is before @1256.
(global $H4B     i32 (i32.const 0x7000000))
;; $NUC4B 960 bytes, three sides of ten nuclei of 32: x, y, z f64 @0 @8 @16 in bohr, the charge i32 @24.
;; $IN4B 960 bytes, the nuclei of the solve in hand, 32 each: x, y, z f64 @0 @8 @16, the charge that its functions
;;   belong to i32 @24, the charge that it has @28.
;; $SHL4B 1,120 bytes, 70 shells of 16: the nucleus's address i32 @0, its shell's row of $TAB4B @4, the first function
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
;; $BL4B 40,000 bytes, 1,250 blocks of 32: the kind's row of $TAB4B i32 @0, the rows @4, the address of the first @8,
;;   the bytes of a row @12, its two pairs @16 @20: the first shell's address in the low half and the second's in the
;;   high, each less $SHL4B, or -1 for none.
;; $MAP4B 490,000 bytes, 392 a block: the place of each function in a padded triangle, i32, two lanes a function, or
;;   -1.
;; $ROWS4B stage 1, 3,360,000 bytes at the most: the rows, two side by side, one a lane: p, the centre's x, y and z,
;;   then the coefficients, 16 bytes from one to the next. Four oxygens of aug-cc-pVTZ on one spot take 3,216,192.
(global $MANY4B  i32 (i32.const 0x71DDF80))
(global $BL4B    i32 (i32.const 0x71DEEC0))
(global $MAP4B   i32 (i32.const 0x71E8B00))
(global $ROWS4B  i32 (i32.const 0x7260540))

;; The integrals over the functions, in hartree and bohr.
;; $ONE4B stage 2, 1,232,064 bytes: nine triangles of w f64: overlap, kinetic energy, attraction, x, y, z, xx, yy, zz.
;; $CORE4B 136,896: the one-electron numbers with the field in them.
(global $ONE4B   i32 (i32.const 0x7594A40))
(global $CORE4B  i32 (i32.const 0x76C1700))

;; The mean field.
;; $FOCK4B 136,896 bytes: its matrix, w f64. $DP4B 136,896: the density, a pair of two functions twice.
;; $KIN4B 410,688: each side's density alone, w f64 a side. $RING4B 1,095,168: eight matrices of w.
;; $LOW4B, $D4B, $PC4B, $PH4B, $PQ4B, $PM4B 270,848 each: the overlap's factor by panels; the density, n rows of st;
;;   four squares by panels. $MISS4B 2,166,784: eight residuals by panels.
;; $ORB4B stage 4, 270,848: n rows of st f64, an orbital a row. $A4B 270,848: the matrix that turns to its diagonal.
;; $EPS4B stage 6, 1,472: the levels.
(global $FOCK4B  i32 (i32.const 0x76E2DC0))
(global $DP4B    i32 (i32.const 0x7704480))
(global $KIN4B   i32 (i32.const 0x7725B40))
(global $RING4B  i32 (i32.const 0x7789F80))
(global $LOW4B   i32 (i32.const 0x7895580))
(global $D4B     i32 (i32.const 0x78D7780))
(global $PC4B    i32 (i32.const 0x7919980))
(global $PH4B    i32 (i32.const 0x795BB80))
(global $PQ4B    i32 (i32.const 0x799DD80))
(global $PM4B    i32 (i32.const 0x79DFF80))
(global $MISS4B  i32 (i32.const 0x7A22180))
(global $ORB4B   i32 (i32.const 0x7C33180))
(global $A4B     i32 (i32.const 0x7C75380))
(global $EPS4B   i32 (i32.const 0x7CB7580))

;; Scratch. Nothing here outlives the call that writes it.
;; $R4B 14,560: two sets of the 455 Hermite integrals, two lanes each. $X4B 65,856: 4,116 sums of two lanes, by
;; Hermite place and function. $ACC4B 38,416: 2,401 integrals of two lanes. $E4B 5,760: the Hermite numbers, three
;; axes of twenty-four rows of ten. $U4B 2,304: twelve rows of twenty-four sums of an axis. $SUM4B 3,136: eight rows
;; of 49 numbers. $GEO4B 17,144: 2,143 coefficients. $F4B 208: the Boys function at thirteen orders, two lanes each.
;; $DIST4B 48: a distance, three places of two lanes. $FACT4B 192: 0 to 11, two lanes each.
;; $GRAM4B 512: the residuals' products, 8 x 8. $L4B 512, $DV4B, $Y4B and $C4B 64 each: their factor, scales, the
;; forward solution and the weights. $EN4B 88: eleven energies. $LV4B 288: a call's levels 7 x 4 f64, then its
;; energies. $LINE4B 1,472: a row of st.
(global $R4B     i32 (i32.const 0x7CB7B40))
(global $X4B     i32 (i32.const 0x7CBB440))
(global $ACC4B   i32 (i32.const 0x7CCB580))
(global $E4B     i32 (i32.const 0x7CD4BC0))
(global $U4B     i32 (i32.const 0x7CD6240))
(global $SUM4B   i32 (i32.const 0x7CD6B40))
(global $GEO4B   i32 (i32.const 0x7CD7780))
(global $F4B     i32 (i32.const 0x7CDBA80))
(global $DIST4B  i32 (i32.const 0x7CDBB80))
(global $FACT4B  i32 (i32.const 0x7CDBBC0))
(global $GRAM4B  i32 (i32.const 0x7CDBC80))
(global $L4B     i32 (i32.const 0x7CDBE80))
(global $DV4B    i32 (i32.const 0x7CDC080))
(global $Y4B     i32 (i32.const 0x7CDC0C0))
(global $C4B     i32 (i32.const 0x7CDC100))
(global $EN4B    i32 (i32.const 0x7CDC140))
(global $LV4B    i32 (i32.const 0x7CDC1C0))
(global $LINE4B  i32 (i32.const 0x7CDC300))

;; The squares, 97l_squares4.wat's.
;; $ZERO4L 1,488 bytes: zeros, the row that stands behind the last of an odd count of functions.
;; $LIST4L and $PICK4L 784 each: up to 49 functions of a pair of shells, those looked at and those picked, 16 bytes
;;   each: the function's coefficients i32 @0, the bytes from a row's first coefficient to its own @4, the bytes from
;;   the kind's first place to its own @8, sixteen times the function in the low half and its place in a padded
;;   triangle in the high @12.
;; $SIFT4L 19,600: the block of a pair of shells with itself, 49 rows of 50 f64. $LEFT4L 400: its diagonal.
;; $BACK4L 614,400: the columns' numbers at the members' places, a row of 50 f64 a column. $FORE4L 614,400: the
;;   weights of the columns, 1,536 f64 a member.
;; $DIAG4L 136,896: the diagonal d, w f64.
;; $ROOT4L 47,104: the density's own factor R, by panels, up to 32 columns; at second order the filled orbitals.
;;   $HALF4L 47,104: a column times it, by panels. $MANY4L 1,130,496: 24 of those side by side, a function a column by
;;   panels. $SIDE4L 192: 24 numbers, the density on each column.
;; $PUSH4L 821,376: what the electrons of each part of a three but the last add to its settled matrix, six triangles
;;   of w f64, in the order A, B, C, AB, AC, BC.
;; $STEP4L stage 7, 26,542,080: b_ia, a filled orbital after another, nk4 rows of v4 f64 by panels.
;; $COL4L stage 3, 210,272,256: the columns, nk rows of w f64. It ends at 0x161FB3C0.
(global $ZERO4L  i32 (i32.const 0x7CDC8C0))
(global $LIST4L  i32 (i32.const 0x7CDCEC0))
(global $PICK4L  i32 (i32.const 0x7CDD200))
(global $SIFT4L  i32 (i32.const 0x7CDD540))
(global $LEFT4L  i32 (i32.const 0x7CE2200))
(global $BACK4L  i32 (i32.const 0x7CE23C0))
(global $FORE4L  i32 (i32.const 0x7D783C0))
(global $DIAG4L  i32 (i32.const 0x7E0E3C0))
(global $ROOT4L  i32 (i32.const 0x7E2FA80))
(global $HALF4L  i32 (i32.const 0x7E3B280))
(global $MANY4L  i32 (i32.const 0x7E46A80))
(global $SIDE4L  i32 (i32.const 0x7F5AA80))
(global $PUSH4L  i32 (i32.const 0x7F5AB40))
(global $STEP4L  i32 (i32.const 0x80233C0))
(global $COL4L   i32 (i32.const 0x99733C0))

;; The kept orbitals, 97n_natural4.wat's.
;; $D4N stage 12, 259,200 bytes: the density of the empty orbitals, a square of v4 by panels.
;; $T4N, $TX4N, $U4N and $UX4N 259,200 each: the steps of one pair of filled orbitals, those turned, twice the one
;;   less the other, and that turned, squares of v4 by panels. $TURN4N 259,200: the turn of the density, v rows of v
;;   f64 rounded up to even, an orbital a row.
;; $FULL4N stage 13, 1,440: the electrons of each of its orbitals, the fullest first. $EPS4N stage 15, 1,472: the
;;   levels that the amplitudes read, the filled and then the kept.
;; $KEEP4N stage 14, 264,960: the kept orbitals, k rows of st f64.
;; $COL4N stage 16, 209,141,760: the turned columns, np rows of nk4 f64, a pair of orbitals a row, a column a place.
;; $G4N stage 17, 2,317,443,200: the turned integrals, np rows of sp f64. It ends at 0xACD425C0.
(global $D4N     i32 (i32.const 0x161FB3C0))
(global $T4N     i32 (i32.const 0x1623A840))
(global $TX4N    i32 (i32.const 0x16279CC0))
(global $U4N     i32 (i32.const 0x162B9140))
(global $UX4N    i32 (i32.const 0x162F85C0))
(global $TURN4N  i32 (i32.const 0x16337A40))
(global $FULL4N  i32 (i32.const 0x16376EC0))
(global $EPS4N   i32 (i32.const 0x16377480))
(global $KEEP4N  i32 (i32.const 0x16377A40))
(global $COL4N   i32 (i32.const 0x163B8540))
(global $G4N     i32 (i32.const 0x22B2C540))
