;; =====================================================================================================
;; 00_memory.wat -- tier S4i, where the shapes, their integrals and the squares of the inner electrons' space stand.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of kernel_s4i.wasm (briefs/INNER.md, B1): one global a region of 97b_wide4.wat, 97l_squares4.wat
;;   and 97i_inner4.wat.
;;
;; WHAT DIFFERS FROM S4H'S MAP (src_s4h/00_memory.wat).
;;   In: $TOUCH4I, every function's number at one nucleus.
;;   Changed: every size that goes by the functions, the shells or the columns. Two waters stand in aug-cc-pwCVTZ on
;;   oxygen and aug-cc-pVDZ on hydrogen: 154 functions, 149 empty orbitals, 58 shells, 1,280 columns. Stage 2 has
;;   eleven triangles. A pair's powers go to 45 an axis and its orders to fourteen, for the momentum's fourth power
;;   takes four powers past the second shell's. $SUM4B has a ninth row. The header has the light's share, the count
;;   of the inner orbitals, the light's two means and i_part's numbers.
;;   $TAB4B stands where S4h has it. Every region after it starts on a multiple of 64 behind the one before. The
;;   names, their order and the layouts are S4h's where nothing else is said.
;;
;; WHY IT EXISTS. The three fragments find their memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/INNER.md, B1 to B4; engine/kernel/briefs/NEXT.md and LIMIT.md, B1 to B5, for the
;;          layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs within `S4I`; its head gives every region's layout.
;;
;; MEMORY IT OWNS.
;;   0x7000000 to 0x110F41C0, 168,772,032 bytes at the limits, and the names under them that S3, S3c and S4 read.
;;   Those five stand where kernel.wasm has them, and S3's header fields sit at address 0 as src/00_memory.wat lists
;;   them:
;;   $LEDGER 0x10000, 256 x 32 bytes; $NUC3 0x1E20000, 384; $MARKS3N 0x1E20400, 2 x 52; $SET3 0x1E21000, 64; $CURVE4
;;   0x1E30000, 16,384; $EXP4 0x1E34000, 2,112. The bytes between are unused and kept.
;;   Every address is under 2^31, and the text compares addresses unsigned.
;;   Each region has the length that it has at the limits, and a smaller solve takes the front of it. The letters: n
;;   functions, st is n rounded up to even, n4 to a multiple of four; w = row(n), a padded triangle, at the most
;;   12,012 numbers; o filled and v empty orbitals; nk columns, nk4 and v4 rounded up to a multiple of four.
;;
;; CALLS. none. CALLED BY. 97b_wide4.wat, 97l_squares4.wat, 97i_inner4.wat. EXPORTS. memory.
;; CERTIFIED. engine/kernel/S4I_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one, and none reaches the memory's end.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; 4,368 pages, the least that hold the last region.
(memory (export "memory") 4368 4368)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; The limits: sides; nuclei of a side; functions; filled orbitals; empty ones; shells, 56 for two waters; columns;
;; columns of the density's own factor.
(global $SIDES4B   i32 (i32.const 2))
(global $SIDELIM4B i32 (i32.const 10))
(global $FUNLIM4B  i32 (i32.const 154))
(global $FILLIM4B  i32 (i32.const 10))
(global $VOIDLIM4B i32 (i32.const 149))
(global $SHLLIM4B  i32 (i32.const 58))
(global $COLLIM4L  i32 (i32.const 1280))
(global $ROOTLIM4L i32 (i32.const 32))

;; $H4B 4,096 bytes, the header.
;;   The readings, 0 after an init: atoms i32 @0, electrons @4, functions @8, solves @12, refusals @16, why @20; the
;;   last solve's steps of the mean field @24, and 0 @28; the last call's @32 @36; repulsion f64 @40, resid @48,
;;   dipole 3 f64 @56, trace @80, arm 2 f64 @88, slope 2 f64 @104, charge @120, response 7 f64 @128, alpha 3 f64 @184,
;;   third @208; the energy of each solve of the last call 7 f64 @216; the last solve's light, the mean of the mass's
;;   part and of the contact's, 2 f64 @272; level 7 x 4 f64 @288: a solve by the mean field, with the outer sum of
;;   second order, with the whole sum, and the light's mean on the mean field's density.
;;   What b_basis and b_reach set, which an init keeps: the space i32 @512, the reach @516.
;;   What an init takes away: the field F and G, 6 f64 @528; the bytes of stages 0 to 7, 8 i32 @576; the nuclei of
;;   each side 2 i32 @612; the light's share, which b_light sets, f64 @624; i_part's eight f64 @800; the columns
;;   kept i32 @896, the members looked at @900, the sides whose functions the columns stand for @904, 0 for none; the
;;   last solve's columns and members, as l_squares reads them, @912 @916.
;;   The solve in hand: nuclei i32 @640, shells @644, n @648, st @652, n4 @656, w @660, the frozen, none, @664, o
;;   @668, v @672, the inner orbitals @676, blocks @680, each side's functions 2 i32 @684.
;;   What it leaves: level 4 f64 @704, functions i32 @736, steps 2 i32 @740, repulsion f64 @752, resid @760, dipole 3
;;   f64 @768, trace @792; its last byte is before @800. The light's two means, 2 f64 @928.
(global $H4B      i32 (i32.const 0x7000000))
;; $NUC4B 640 bytes, two sides of ten nuclei of 32: x, y, z f64 @0 @8 @16 in bohr, the charge i32 @24.
;; $IN4B 640 bytes, the nuclei of the solve in hand, 32 each: x, y, z f64 @0 @8 @16, the charge that its functions
;;   belong to i32 @24, the charge that it has @28.
;; $SHL4B 928 bytes, 58 shells of 16: the nucleus's address i32 @0, its shell's row of $TAB4B @4, the first
;;   function @8, the address of its numbers in $BASE4B @12.
(global $NUC4B    i32 (i32.const 0x7001000))
(global $IN4B     i32 (i32.const 0x7001280))
(global $SHL4B    i32 (i32.const 0x7001500))
;; $TAB4B 91,526 bytes, 98b_table4i.wat's: @0 the declared numbers, 216 f64; @0x7F0 the start's electrons, two f64 a
;;   shell; @0xC70 the factors of a component's terms, six f64 each; @0x1120 the shells, four i32 each: the order,
;;   the functions along the radius, the Gaussians, the first number; @0x15A0 the shells of a space's element, two
;;   i32: the first, how many; @0x15E0 the kinds, six i32 each: the order, the Hermite places, the functions, the
;;   coefficients, the first of its counts, the first of its places; then bytes: @0x17E0 a kind's two orders and
;;   functions along the radius, @0x1840 the terms of a component, @0x1860 their powers, eighteen a component,
;;   @0x1A30 the powers of a Hermite place, three each; then i16: @0x2590 a place's step, four each, @0x43E0 the
;;   place of a sum of powers, 165 rows of 165; then bytes: @0x118A0 counts, @0x11A70 places.
(global $TAB4B    i32 (i32.const 0x7002000))
;; $BOYS4B stage 0, 143,224 bytes: 769 knots of 23 f64, F_0 to F_22 at T = knot / 16; then $BASE4B, 216 f64: a
;;   shell's exponents and coefficients, shell after shell.
(global $BOYS4B   i32 (i32.const 0x70185C0))
(global $BASE4B   i32 (i32.const 0x703AE78))

;; The index lists, laid by an init from $TAB4B.
;; $PLAIN4B 2,912 bytes, the 364 Hermite places whose step has one term, and $TWICE4B 4,832, the 604 whose step
;;   has two, 8 bytes each, the lower order first: sixteen times the place i16 @0, the one a step lower @2 and the
;;   one two steps lower @4, sixteen times the axis i8 @6, sixteen times the factor @7. $UPTO4B 136: the bytes of
;;   either list up to order 0 to 16, two i32 an order.
;; $HOP4B 19,029,780 bytes: for a first pair of order 0 to 8 and a kind of the second, a row a Hermite place of the
;;   first: sixteen times the place of the sum of the powers, i16, a coefficient of the second each. $HOPAT4B 756:
;;   where each starts, 21 i32 an order.
(global $PLAIN4B  i32 (i32.const 0x703B540))
(global $TWICE4B  i32 (i32.const 0x703C0C0))
(global $UPTO4B   i32 (i32.const 0x703D3C0))
(global $HOPAT4B  i32 (i32.const 0x703D480))
(global $HOP4B    i32 (i32.const 0x703D780))

;; The pairs of shells.
;; $MANY4B 6,896 bytes: 1,722 i32, 82 a kind, how many pairs have a kind and a count of rows, then where the next of
;;   them goes; and 8 bytes over.
;; $BL4B 27,712 bytes, 866 blocks of 32: the kind's row of $TAB4B i32 @0, the rows @4, the address of the first @8,
;;   the bytes of a row @12, its two pairs @16 @20: the first shell's address in the low half and the second's in the
;;   high, each less $SHL4B, or -1 for none.
;; $MAP4B 561,168 bytes, 648 a block: the place of each function in a padded triangle, i32, two lanes a function,
;;   or -1.
;; $ROWS4B stage 1, 1,600,000 bytes at the most: the rows, two side by side, one a lane: p, the centre's x, y and z,
;;   then the coefficients, 16 bytes from one to the next. Two oxygens and four hydrogens of the third space on one
;;   spot take 1,486,528, the most of any nuclei within the limits.
(global $MANY4B   i32 (i32.const 0x82636C0))
(global $BL4B     i32 (i32.const 0x82651C0))
(global $MAP4B    i32 (i32.const 0x826BE00))
(global $ROWS4B   i32 (i32.const 0x82F4E40))

;; The integrals over the functions, in hartree and bohr.
;; $ONE4B stage 2, 1,057,056 bytes: eleven triangles of w f64: overlap, kinetic energy, attraction, x, y, z, xx, yy,
;;   zz, the momentum's fourth power, the contact with the nuclei.
;; $CORE4B 96,096: the one-electron numbers with the field and the light's share in them.
(global $ONE4B    i32 (i32.const 0x847B840))
(global $CORE4B   i32 (i32.const 0x857D980))

;; The mean field.
;; $FOCK4B 96,096 bytes: its matrix, w f64. $DP4B 96,096: the density, a pair of two functions twice.
;; $KIN4B 192,192: each side's density alone, w f64 a side. $RING4B 768,768: eight matrices of w.
;; $LOW4B, $D4B, $PC4B, $PH4B, $PQ4B, $PM4B 194,688 each: the overlap's factor by panels; the density, n rows of st;
;;   four squares by panels. $MISS4B 1,557,504: eight residuals by panels.
;; $ORB4B stage 4, 194,688: n rows of st f64, an orbital a row. $A4B 194,688: the matrix that turns to its diagonal.
;; $EPS4B stage 6, 1,232: the levels.
(global $FOCK4B   i32 (i32.const 0x8595100))
(global $DP4B     i32 (i32.const 0x85AC880))
(global $KIN4B    i32 (i32.const 0x85C4000))
(global $RING4B   i32 (i32.const 0x85F2EC0))
(global $LOW4B    i32 (i32.const 0x86AE9C0))
(global $D4B      i32 (i32.const 0x86DE240))
(global $PC4B     i32 (i32.const 0x870DAC0))
(global $PH4B     i32 (i32.const 0x873D340))
(global $PQ4B     i32 (i32.const 0x876CBC0))
(global $PM4B     i32 (i32.const 0x879C440))
(global $MISS4B   i32 (i32.const 0x87CBCC0))
(global $ORB4B    i32 (i32.const 0x89480C0))
(global $A4B      i32 (i32.const 0x8977940))
(global $EPS4B    i32 (i32.const 0x89A71C0))

;; Scratch. Nothing here outlives the call that writes it.
;; $R4B 31,008: two sets of the 969 Hermite integrals, two lanes each. $X4B 213,840: 13,365 sums of two lanes, by
;; Hermite place and function. $ACC4B 104,976: 6,561 integrals of two lanes. $E4B 15,120: the Hermite numbers, three
;; axes of 45 rows of fourteen. $U4B 5,400: fifteen rows of 45 sums of an axis. $SUM4B 5,840: nine rows of 81
;; numbers, and 8 bytes over. $GEO4B 61,192: 7,649 coefficients. $F4B 272: the Boys function at seventeen orders,
;; two lanes each. $DIST4B 48: a distance, three places of two lanes. $FACT4B 256: 0 to 15, two lanes each.
;; $GRAM4B 512: the residuals' products, 8 x 8. $L4B 512, $DV4B, $Y4B and $C4B 64 each: their factor, scales, the
;; forward solution and the weights. $EN4B 88: eleven energies. $LV4B 288: a call's levels 7 x 4 f64, then its
;; energies. $LINE4B 1,232: a row of st. $TOUCH4I 1,232: every function at one nucleus, n f64.
(global $R4B      i32 (i32.const 0x89A76C0))
(global $X4B      i32 (i32.const 0x89AF000))
(global $ACC4B    i32 (i32.const 0x89E3380))
(global $E4B      i32 (i32.const 0x89FCDC0))
(global $U4B      i32 (i32.const 0x8A00900))
(global $SUM4B    i32 (i32.const 0x8A01E40))
(global $GEO4B    i32 (i32.const 0x8A03540))
(global $F4B      i32 (i32.const 0x8A12480))
(global $DIST4B   i32 (i32.const 0x8A125C0))
(global $FACT4B   i32 (i32.const 0x8A12600))
(global $GRAM4B   i32 (i32.const 0x8A12700))
(global $L4B      i32 (i32.const 0x8A12900))
(global $DV4B     i32 (i32.const 0x8A12B00))
(global $Y4B      i32 (i32.const 0x8A12B40))
(global $C4B      i32 (i32.const 0x8A12B80))
(global $EN4B     i32 (i32.const 0x8A12BC0))
(global $LV4B     i32 (i32.const 0x8A12C40))
(global $LINE4B   i32 (i32.const 0x8A12D80))
(global $TOUCH4I  i32 (i32.const 0x8A13280))

;; The squares, 97l_squares4.wat's.
;; $ZERO4L 1,248 bytes: zeros, the row that stands behind the last of an odd count of functions.
;; $LIST4L and $PICK4L 1,296 each: up to 81 functions of a pair of shells, those looked at and those picked, 16 bytes
;;   each: the function's coefficients i32 @0, the bytes from a row's first coefficient to its own @4, the bytes from
;;   the kind's first place to its own @8, sixteen times the function in the low half and its place in a padded
;;   triangle in the high @12.
;; $SIFT4L 53,136: the block of a pair of shells with itself, 81 rows of 82 f64. $LEFT4L 656: its diagonal.
;; $BACK4L 839,680: the columns' numbers at the members' places, a row of 82 f64 a column. $FORE4L 829,440: the
;;   weights of the columns, 1,280 f64 a member.
;; $DIAG4L 96,096: the diagonal d, w f64.
;; $ROOT4L 39,936: the density's own factor R, by panels, up to 32 columns; at second order the filled orbitals.
;;   $HALF4L 39,936: a column times it, by panels. $MANY4L 958,464: 24 of those side by side, a function a column
;;   by panels. $SIDE4L 192: 24 numbers, the density on each column.
;; $STEP4L stage 7, 15,564,800: b_ia, a filled orbital after another, nk4 rows of v4 f64 by panels.
;; $COL4L stage 3, 123,002,880: the columns, nk rows of w f64. It ends at 0x110F41C0.
(global $ZERO4L   i32 (i32.const 0x8A13780))
(global $LIST4L   i32 (i32.const 0x8A13C80))
(global $PICK4L   i32 (i32.const 0x8A141C0))
(global $SIFT4L   i32 (i32.const 0x8A14700))
(global $LEFT4L   i32 (i32.const 0x8A216C0))
(global $BACK4L   i32 (i32.const 0x8A21980))
(global $FORE4L   i32 (i32.const 0x8AEE980))
(global $DIAG4L   i32 (i32.const 0x8BB9180))
(global $ROOT4L   i32 (i32.const 0x8BD0900))
(global $HALF4L   i32 (i32.const 0x8BDA500))
(global $MANY4L   i32 (i32.const 0x8BE4100))
(global $SIDE4L   i32 (i32.const 0x8CCE100))
(global $STEP4L   i32 (i32.const 0x8CCE1C0))
(global $COL4L    i32 (i32.const 0x9BA61C0))
