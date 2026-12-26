;; 00_memory.wat of the module that solves a molecule's electrons, kernel_s4e.wasm (briefs/EXACT.md, B1 and B2).
;; Hand-written. The module is this fragment; S3's src/95_nucleus3.wat and src/96_table3n.wat, S3c's
;; src_s3c/95c_closed3.wat and S4's src/98_table4.wat, all unchanged; 97e_exact4.wat and 98e_table4e.wat. Every
;; address those four name is the address kernel.wasm has. S3's header fields sit at address 0 as src/00_memory.wat
;; lists them (row3 256 to binding3 288, ledger_count 60).
;;   $LEDGER   0x10000, 256 x 32 bytes: S0's shared ledger, written by S3's n_assemble
;;   $NUC3     0x1E20000, 384 bytes: S3's ten declared rows
;;   $MARKS3N  0x1E20400, 2 x 52 bytes: S3's marks
;;   $SET3     0x1E21000, 64 bytes: S3c's closed set or nucleus
;;   $CURVE4   0x1E30000, 16,384 bytes, and $EXP4 0x1E34000, 2,112 bytes: S4's curves and the exponential's table
;; This tier stands on pages 1,792 to 1,882, past the joined kernel's 1,786. The pages between are unused and kept.

;; 1,883 pages = 1,792 + 91. The regions below and their scratch end 5,955,216 bytes into the 91 pages' 5,963,776.
(memory (export "memory") 1883 1883)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; The limits. Ten orbitals hold at most 252 = 10!/(5! 5!) strings a spin and 63,504 = 252 x 252 determinants.
(global $ORBS4E  i32 (i32.const 10))
(global $NUCS4E  i32 (i32.const 10))
(global $STRS4E  i32 (i32.const 252))
(global $DETS4E  i32 (i32.const 63504))

;; The sizes the layouts name, as exact4.rs names them. n orbitals; np = n (n + 1) / 2 pairs of them; st and sp are
;; n and np rounded up to even. nas and nbs are the strings of the first and of the second spin; sta and stb are the
;; two rounded up to even. A pair i >= j stands at i (i + 1) / 2 + j of a packed triangle. A row is st, sp, sta or
;; stb numbers wide, and its place past the last number holds a zero. Every region starts at a multiple of 64.

;; $H4E 4,096 bytes, the header. The readings: atoms i32 @0, electrons i32 @4, orbitals i32 @8, dets i32 @12,
;;   steps i32 @16, solves i32 @20, refusals i32 @24, why i32 @28, energy f64 @32, repulsion f64 @40, resid f64 @48,
;;   dipole 3 f64 @56, trace f64 @80, arm 2 f64 @88, slope 2 f64 @104, charge f64 @120. The bytes of the nine stages
;;   as the last solve left them: 9 i32 @128. The solve in hand: shells i32 @164, n @168, the bytes of st numbers
;;   @172, np @176, the bytes of sp numbers @180, the electrons of the first spin @184 and of the second @188, pairs
;;   of shells @192. The strings that stand: their three counts n, electrons, electrons @196 to @204; nas @208, the
;;   moves of a first string @212, nbs @216, the moves of a second string @220, nl, the strings a pair of orbitals
;;   joins two by two @224, the pairs p > q @228, the bytes of sta numbers @232 and of stb numbers @236. The state:
;;   the addresses of stage 6's second matrix @240 and of its diagonal @244, the bytes of a vector @248; its energy
;;   without the nuclei f64 @256 and its residual f64 @264.
;; $TRI4E 1,024 bytes in the header's page, 16 rows of 16 i32: the place of the pair (i, j) in a packed triangle.
(global $H4E     i32 (i32.const 0x7000000))
(global $TRI4E   i32 (i32.const 0x7000800))
;; $NUC4E 512 bytes, ten nuclei of 32: x, y, z f64 @0 @8 @16 in bohr, the charge i32 @24.
(global $NUC4E   i32 (i32.const 0x7001000))
;; $TAB4E 1,088 bytes, 98e_table4e.wat's: @0 ten elements of six exponents, three a shell; @480 the nine contraction
;;   numbers of 1s, 2s and 2p; @552 ten signs, f64; @640 four classes of eight bytes; @672 31 pairs of functions,
;;   two bytes each; @736 67 coefficients, two bytes each; @872 100 places of sums; @976 35 orders of three bytes.
(global $TAB4E   i32 (i32.const 0x7001200))
;; $BOYS4E stage 0, 56,592 bytes: 577 knots of twelve f64, the Boys function F_0 to F_11 at T = knot / 16; then
;; $BASE4E ten elements of 15 f64: exponents of the first shell, of the second; coefficients of 1s, 2s and 2p.
(global $BOYS4E  i32 (i32.const 0x7001640))
(global $BASE4E  i32 (i32.const 0x700EEA0))

;; The pairs of Gaussians.
;; $SHL4E 160 bytes, ten shells of 16: the nucleus's address i32 @0, 0 s or 1 sp i32 @4, the first function i32 @8,
;;   the element's address in $BASE4E i32 @12.
;; $PAIR4E 5,280 bytes, 55 pairs of shells of 96: the first row's address i32 @0, the end of the rows i32 @4, the
;;   bytes of two rows side by side i32 @8, the class i32 @12, the rows, 6 or 9, i32 @16, the two shells' addresses
;;   i32 @20 @24, the pairs of functions i32 @28, and 16 i32 @32, eight times the place of each in a triangle.
;; $ROWS4E stage 1, 20,400 bytes: the rows, two side by side, one a lane: p, the centre's x, y and z, then the
;;   coefficients, 16 bytes from one to the next.
(global $SHL4E   i32 (i32.const 0x700F380))
(global $PAIR4E  i32 (i32.const 0x700F440))
(global $ROWS4E  i32 (i32.const 0x7010900))

;; The integrals over the basis, in hartree and bohr.
;; $ONE4E stage 2, 2,688 bytes: six triangles of sp f64: overlap, kinetic energy, attraction, the moments of x, y, z.
;; $TWO4E stage 3, 24,640 bytes: np rows of sp f64, (ij|kl), a row a pair ij.
;; $MEAN4E 24,640 bytes, the same shape: the mean field's matrix.
(global $ONE4E   i32 (i32.const 0x70158C0))
(global $TWO4E   i32 (i32.const 0x7016340))
(global $MEAN4E  i32 (i32.const 0x701C380))

;; The orbitals and the integrals over them.
;; $ORB4E stage 4, 800 bytes: n rows of st f64, an orbital a row, lowest first.
;; $HALF4E 24,640 bytes: np rows of sp f64, the first pair turned to the orbitals, the second over the basis.
;; $OVER4E stage 5, 25,088 bytes: np + 1 rows of sp f64: the one-electron numbers, then (pq|rs), a row a pair pq.
(global $ORB4E   i32 (i32.const 0x70223C0))
(global $HALF4E  i32 (i32.const 0x7022700))
(global $OVER4E  i32 (i32.const 0x7028740))

;; The strings.
;; $MASKA4E, $MASKB4E 1,008 bytes each: the masks of the first and of the second spin's strings, i32, rising.
;; $MOVEA4E, $MOVEB4E 50,400 bytes each: the moves, string after string, eight bytes each: 16 nl times the string
;;   the move ends at i32 @0, that string u16 @4, and 8 times its pair of orbitals, np more where its sign is -1,
;;   u16 @6.
;; $PQ4E 180 bytes: the places of the pairs of orbitals p > q in a packed triangle, i32.
;; $SIDE4E 50,400 bytes: nl entries a pair, 16 bytes each: eight times the lower string i32 @0, eight times the higher
;;   i32 @4, the sign f64 @8.
;; $FA4E, $FB4E 112,896 bytes each: nas and nbs rows of sp f64, the field of a string's own electrons on each pair.
;; $FT4E 221,760 bytes: 2 np rows of stb f64: $FB4E by pair, then the same with the sign turned.
(global $MASKA4E i32 (i32.const 0x702E940))
(global $MASKB4E i32 (i32.const 0x702ED40))
(global $MOVEA4E i32 (i32.const 0x702F140))
(global $MOVEB4E i32 (i32.const 0x703B640))
(global $PQ4E    i32 (i32.const 0x7047B40))
(global $SIDE4E  i32 (i32.const 0x7047C00))
(global $FA4E    i32 (i32.const 0x7054540))
(global $FB4E    i32 (i32.const 0x706FE40))
(global $FT4E    i32 (i32.const 0x708B740))

;; $OWN4E stage 6, 1,524,096 bytes: the first spin's matrix, nas rows of sta f64; the second spin's, nbs rows of stb;
;;   the diagonal of the whole, nas rows of stb.
(global $OWN4E   i32 (i32.const 0x70C1980))

;; The vectors, 508,032 bytes each, nas rows of stb f64: $X4E stage 7, the state, and $HX4E what the Hamiltonian
;; makes of it; $W4E and $HW4E the next direction and the same of it; $P4E and $HP4E the last step and the same of it.
;; 512 bytes stand between one and the next, so that no two start within 640 bytes of each other in a page of 4,096.
;; $Z4E 282,240 bytes: nas rows of 2 nl f64, the columns a pair of orbitals gathers. $e_lay_halves lays its signed
;; rows there first.
;; $SG4E 39,608 bytes: a row of 2 np f64 a pair pq of $PQ4E: (pq|rs) by rs, then the same with the sign turned; and a
;; place past the last. The 242,632 bytes from there to $DENS4E are free.
;; $DENS4E stage 8, 448 bytes: the density over the basis, a packed triangle of sp f64.
(global $X4E     i32 (i32.const 0x7235B00))
(global $HX4E    i32 (i32.const 0x72B1D80))
(global $W4E     i32 (i32.const 0x732E000))
(global $HW4E    i32 (i32.const 0x73AA280))
(global $P4E     i32 (i32.const 0x7426500))
(global $HP4E    i32 (i32.const 0x74A2780))
(global $Z4E     i32 (i32.const 0x751EA00))
(global $SG4E    i32 (i32.const 0x7563880))
(global $DENS4E  i32 (i32.const 0x75A8700))

;; Scratch. Nothing here outlives the call that writes it.
;; $R4E 560: the 35 Hermite integrals of a read, two lanes each. $SX4E 2,560: 160 sums of two lanes, by Hermite place
;; and pair of functions. $XS4E 1,280: their lanes added. $ACC4E 2,048: the integrals of two pairs of shells.
;; $SUM4E 688: five kinds of sixteen f64, then the two arms of a row, three f64 each. $SQ4E 800: a square of n rows of
;; st. $LOW4E 800: the overlap's factor, or the density's orbitals. $EIG4E 800: the mean field over the orbitals, or
;; the 3 x 3 matrix and its states. $VEC4E, $FOCK4E, $TRN4E 448 each: packed triangles. $LINE4E 80: a row of st.
;; $FAR4E 4,480: n rows of sp. $PLACE4E 4,096: a string's index by its mask. $LEVEL4E 2,016: a row of stb. $EN4E 88:
;; eleven energies. $F4E 80: the Boys function at five orders, two lanes each.
(global $R4E     i32 (i32.const 0x75A88C0))
(global $SX4E    i32 (i32.const 0x75A8B00))
(global $XS4E    i32 (i32.const 0x75A9500))
(global $ACC4E   i32 (i32.const 0x75A9A00))
(global $SUM4E   i32 (i32.const 0x75AA200))
(global $SQ4E    i32 (i32.const 0x75AA4C0))
(global $LOW4E   i32 (i32.const 0x75AA800))
(global $EIG4E   i32 (i32.const 0x75AAB40))
(global $VEC4E   i32 (i32.const 0x75AAE80))
(global $FOCK4E  i32 (i32.const 0x75AB040))
(global $TRN4E   i32 (i32.const 0x75AB200))
(global $LINE4E  i32 (i32.const 0x75AB3C0))
(global $FAR4E   i32 (i32.const 0x75AB440))
(global $PLACE4E i32 (i32.const 0x75AC5C0))
(global $LEVEL4E i32 (i32.const 0x75AD5C0))
(global $EN4E    i32 (i32.const 0x75ADDC0))
(global $F4E     i32 (i32.const 0x75ADE40))
