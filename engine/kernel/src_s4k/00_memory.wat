;; =====================================================================================================
;; 00_memory.wat -- tier S4a's second module, S4k, where the shapes and their integrals stand.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of the first half of kernel_s4k.wasm (briefs/NITROGEN.md, B1): one global a region of
;;   97b_wide4.wat. The second half's map is 01_amps.wat, from 0x40000000 on.
;;
;; WHAT DIFFERS FROM S4B'S MAP (src_s4b/00_memory.wat).
;;   Nitrogen's shells make the table and stage 0 longer. $TAB4B stands where it stood. $BOYS4B, and $BASE4B behind it,
;;   stand under the header, in bytes that S4b's map leaves unused. No other region, no limit and no page moves.
;;
;; WHY IT EXISTS. 97b_wide4.wat finds its memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/NITROGEN.md, B1; engine/kernel/briefs/WIDE.md, B1 to B5, for the layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/wide4.rs, `Wide4` within `S4K`, whose head gives every region's layout.
;;
;; MEMORY IT OWNS.
;;   0x6FE0000 to 0x6FF6CD8, stage 0; 0x7000000 to 0x3CAAE080, 900,390,016 bytes at the limits; and the names under
;;   them that S3, S3c and S4 read.
;;   Those five stand where kernel.wasm has them, and S3's header fields sit at address 0 as src/00_memory.wat lists
;;   them:
;;   $LEDGER 0x10000, 256 x 32 bytes; $NUC3 0x1E20000, 384; $MARKS3N 0x1E20400, 2 x 52; $SET3 0x1E21000, 64; $CURVE4
;;   0x1E30000, 16,384; $EXP4 0x1E34000, 2,112. The bytes between are unused and kept.
;;   Each region has the length that it has at the limits, and a smaller solve takes the front of it. The letters: n
;;   functions, st is n rounded up to even, n4 to a multiple of four; w = row(n), a padded triangle, at the most 7,688
;;   numbers; o filled and v empty orbitals, m = o + v, np = m (m + 1) / 2, sp is np rounded up to even.
;;
;; CALLS. none. CALLED BY. 97b_wide4.wat. EXPORTS. memory.
;; CERTIFIED. engine/kernel/S4A_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one, and none reaches 0x40000000.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; 24,360 pages: the second half's last region ends 640 bytes before their end.
(memory (export "memory") 24360 24360)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; The limits: nuclei of a side; functions; filled orbitals; empty ones; the two together; shells; numbers of a pair
;; of shells in $BL4B's list.
(global $SIDELIM4B i32 (i32.const 10))
(global $FUNLIM4B  i32 (i32.const 123))
(global $FILLIM4B  i32 (i32.const 15))
(global $VOIDLIM4B i32 (i32.const 108))
(global $BOTHLIM4B i32 (i32.const 120))
(global $SHLLIM4B  i32 (i32.const 70))

;; $H4B 4,096 bytes, the header.
;;   The readings, 0 after an init: atoms i32 @0, electrons @4, functions @8, solves @12, refusals @16, why @20; the
;;   last solve's steps of the mean field @24 and cycles of the amplitudes @28; the last call's @32 @36; repulsion f64
;;   @40, resid @48, dipole 3 f64 @56, trace @80, arm 2 f64 @88, slope 2 f64 @104, charge @120, response 7 f64 @128,
;;   alpha 3 f64 @184, third @208; the energy of each solve of the last call 7 f64 @216; level 7 x 4 f64 @288, a solve
;;   by the mean field, second order, CCSD and CCSD(T).
;;   What b_basis and b_reach set, which an init keeps: the space i32 @512, the reach @516.
;;   What an init takes away: the field F and G, 6 f64 @528; the bytes of stages 0 to 7, 8 i32 @576; 1 where the
;;   second half ran in the last solve i32 @608; the nuclei of each side 3 i32 @612.
;;   The solve in hand: nuclei i32 @640, shells @644, n @648, st @652, n4 @656, w @660, the frozen @664, o @668, v
;;   @672, sp @676, blocks @680, each side's functions 3 i32 @684, m @696, np @700.
;;   What it leaves: level 4 f64 @704, functions i32 @736, steps 2 i32 @740, repulsion f64 @752, resid @760, dipole 3
;;   f64 @768, trace @792; its last byte is before @800.
(global $H4B     i32 (i32.const 0x7000000))
;; $NUC4B 960 bytes, three sides of ten nuclei of 32: x, y, z f64 @0 @8 @16 in bohr, the charge i32 @24.
;; $IN4B 960 bytes, the nuclei of the solve in hand, 32 each: x, y, z f64 @0 @8 @16, the charge that its functions
;;   belong to i32 @24, the charge that it has @28.
;; $SHL4B 1,120 bytes, 70 shells of 16: the nucleus's address i32 @0, its shell's row of $TAB4B @4, the first function
;;   @8, the address of its numbers in $BASE4B @12.
(global $NUC4B   i32 (i32.const 0x7001000))
(global $IN4B    i32 (i32.const 0x7001400))
(global $SHL4B   i32 (i32.const 0x7001800))
;; $TAB4B 7,584 bytes, 98b_table4k.wat's: @0x400 the factors of a component's terms, three f64 each; @0x640 the kinds,
;;   six i32 each: the order, the Hermite places, the functions, the coefficients, the first of its counts, the first
;;   of its places; then bytes: @0x740 a kind's two orders and functions along the radius, @0x770 the terms of a
;;   component, @0x780 their powers, nine a component, @0x800 the powers of a Hermite place, three each, @0xA00 a
;;   place's step, four each, @0xD00 the place of a sum of powers, @0x1200 counts, @0x1300 places. Behind them what
;;   grows with an element: @0x1590 the declared numbers, 140 f64; @0x19F0 the start's electrons, two f64 a shell;
;;   @0x1BB0 the 28 shells, four i32 each: the order, the functions along the radius, the Gaussians, the first number,
;;   nitrogen's from the 17th on; @0x1D70 the shells of a space's hydrogen, oxygen and nitrogen, two i32 each: the
;;   first, how many.
(global $TAB4B   i32 (i32.const 0x7002000))
;; $BOYS4B stage 0, 93,400 bytes: 769 knots of fifteen f64, F_0 to F_14 at T = knot / 16; then $BASE4B, 140 f64: a
;;   shell's exponents and coefficients, shell after shell.
(global $BOYS4B  i32 (i32.const 0x6FE0000))
(global $BASE4B  i32 (i32.const 0x6FF6878))

;; The index lists, laid by an init from $TAB4B.
;; $PLAIN4B 704 bytes, the 88 Hermite places whose step has one term, and $TWICE4B 608, the 76 whose step has two, 8
;;   bytes each, the lower order first: sixteen times the place i16 @0, the one a step lower @2 and the one two steps
;;   lower @4, sixteen times the axis i8 @6, sixteen times the factor @7. $UPTO4B 72: the bytes of either list up to
;;   order 0 to 8, two i32 an order.
;; $HOP4B 90,020 bytes: for a first pair of order 0 to 4 and a kind of the second, a row a Hermite place of the first:
;;   sixteen times the place of the sum of the powers, i16, a coefficient of the second each. $HOPAT4B 200: where each
;;   starts, ten i32 an order.
(global $PLAIN4B i32 (i32.const 0x701AB40))
(global $TWICE4B i32 (i32.const 0x701AE00))
(global $UPTO4B  i32 (i32.const 0x701B080))
(global $HOP4B   i32 (i32.const 0x701B100))
(global $HOPAT4B i32 (i32.const 0x70310C0))

;; The pairs of shells.
;; $MANY4B 2,600 bytes: 650 i32, how many pairs have a kind and a count of rows, then where the next of them goes.
;; $BL4B 39,936 bytes, 1,248 blocks of 32: the kind's row of $TAB4B i32 @0, the rows @4, the address of the first @8,
;;   the bytes of a row @12, its two pairs @16 @20: the first shell's address in the low half and the second's in the
;;   high, each less $SHL4B, or -1 for none.
;; $MAP4B 249,600 bytes, 200 a block: the place of each function in a padded triangle, i32, two lanes a function, or
;;   -1.
;; $ROWS4B stage 1, 960,000 bytes at the most: the rows, two side by side, one a lane: p, the centre's x, y and z,
;;   then the coefficients, 16 bytes from one to the next.
(global $MANY4B  i32 (i32.const 0x70311C0))
(global $BL4B    i32 (i32.const 0x7031C00))
(global $MAP4B   i32 (i32.const 0x703B800))
(global $ROWS4B  i32 (i32.const 0x74B1A40))

;; The integrals over the functions, in hartree and bohr.
;; $ONE4B stage 2, 553,536 bytes: nine triangles of w f64: overlap, kinetic energy, attraction, x, y, z, xx, yy, zz.
;; $CORE4B 61,504: the one-electron numbers with the field in them.
;; $TWO4B stages 3 and 5, 472,842,752 bytes: w rows of w f64, (ij|kl), a row a pair ij; the turn lays a row's pairs of
;;   orbitals in its place.
(global $ONE4B   i32 (i32.const 0x7084480))
(global $CORE4B  i32 (i32.const 0x710B6C0))
(global $TWO4B   i32 (i32.const 0x759D000))

;; The mean field.
;; $FOCK4B 61,504 bytes: its matrix, w f64. $DP4B 61,504: the density, a pair of two functions twice. $KIN4B 184,512:
;;   each side's density alone, w f64 a side. $RING4B 492,032: eight matrices of w.
;; $LOW4B, $D4B, $CROSS4B, $PC4B, $PH4B, $PQ4B 123,008 each: the overlap's factor by panels; the density, n rows of
;;   st; the exchange, n rows of st; three squares by panels. $PM4B 984,064: eight squares by panels. $MISS4B 984,064:
;;   eight residuals by panels.
;; $ORB4B stage 4, 122,016: n rows of st f64, an orbital a row. $A4B 122,016: the matrix that turns to its diagonal.
;; $EPS4B stage 6, 992: the levels.
(global $FOCK4B  i32 (i32.const 0x711A700))
(global $DP4B    i32 (i32.const 0x7129740))
(global $KIN4B   i32 (i32.const 0x7138780))
(global $RING4B  i32 (i32.const 0x7165840))
(global $LOW4B   i32 (i32.const 0x71DE100))
(global $D4B     i32 (i32.const 0x71FC380))
(global $CROSS4B i32 (i32.const 0x721A600))
(global $PC4B    i32 (i32.const 0x7238880))
(global $PH4B    i32 (i32.const 0x7256B00))
(global $PQ4B    i32 (i32.const 0x7274D80))
(global $PM4B    i32 (i32.const 0x7293040))
(global $MISS4B  i32 (i32.const 0x73842C0))
(global $ORB4B   i32 (i32.const 0x7475540))
(global $A4B     i32 (i32.const 0x74937C0))
(global $EPS4B   i32 (i32.const 0x7084080))

;; $G4B stage 7, the seam, 421,660,800 bytes: np rows of sp f64, (pq|rs). It ends at 0x3CAAE080.
(global $G4B     i32 (i32.const 0x2388D800))

;; Scratch. Nothing here outlives the call that writes it.
;; $R4B 5,280: two sets of the 165 Hermite integrals, two lanes each. $X4B 14,000: 875 sums of two lanes, by Hermite
;; place and function. $ACC4B 10,000: 625 integrals of two lanes. $E4B 2,880: the Hermite numbers, three axes of
;; fifteen rows of eight. $U4B 1,440: twelve rows of fifteen sums of an axis. $SUM4B 1,600: eight rows of 25 numbers.
;; $GEO4B 7,000: 875 coefficients. $F4B 144: the Boys function at nine orders, two lanes each. $DIST4B 48: a distance,
;; three places of two lanes. $FACT4B 128: 0 to 7, two lanes each.
;; $GRAM4B 512: the residuals' products, 8 x 8. $L4B 512, $DV4B, $Y4B and $C4B 64 each: their factor, scales, the
;; forward solution and the weights. $EN4B 88: eleven energies. $LV4B 280: a call's levels 7 x 4 f64, then its
;; energies.
;; $ZERO4B 1,024: zeros. $NONE4B 1,024: what no one reads. $LINE4B 1,024: a row of st.
(global $R4B     i32 (i32.const 0x7078700))
(global $X4B     i32 (i32.const 0x7079BC0))
(global $ACC4B   i32 (i32.const 0x707D280))
(global $E4B     i32 (i32.const 0x707F9C0))
(global $U4B     i32 (i32.const 0x7080500))
(global $SUM4B   i32 (i32.const 0x7080AC0))
(global $GEO4B   i32 (i32.const 0x7081100))
(global $F4B     i32 (i32.const 0x7082C80))
(global $DIST4B  i32 (i32.const 0x7082D40))
(global $FACT4B  i32 (i32.const 0x7082D80))
(global $GRAM4B  i32 (i32.const 0x7082E00))
(global $L4B     i32 (i32.const 0x7083000))
(global $DV4B    i32 (i32.const 0x7083200))
(global $Y4B     i32 (i32.const 0x7083240))
(global $C4B     i32 (i32.const 0x7083280))
(global $EN4B    i32 (i32.const 0x70832C0))
(global $LV4B    i32 (i32.const 0x7083340))
(global $ZERO4B  i32 (i32.const 0x7083480))
(global $NONE4B  i32 (i32.const 0x7083880))
(global $LINE4B  i32 (i32.const 0x7083C80))
