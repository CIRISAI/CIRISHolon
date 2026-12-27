;; 00_memory.wat of the module that solves three molecules together, kernel_s4t.wasm (briefs/THIRD.md, B1 and B2).
;; Hand-written. The module is this fragment; the six kernel_s4e.wasm has after its own memory, all unchanged: S3's
;; src/95_nucleus3.wat and src/96_table3n.wat, S3c's src_s3c/95c_closed3.wat, S4's src/98_table4.wat, and S4e's
;; src_s4e/97e_exact4.wat and src_s4e/98e_table4e.wat; and 97t_triple4.wat.
;; The addresses under 0x7000000 are kernel.wasm's, and $H4E to $SHL4E are kernel_s4e.wasm's. S4e's other regions hold
;; what they hold there, as src_s4e/00_memory.wat lays it out, and stand where this map puts them: the integrals are
;; formed here over three molecules at once, 21 orbitals and nine nuclei.
;;   $LEDGER   0x10000, 256 x 32 bytes: S0's shared ledger, written by S3's n_assemble
;;   $NUC3     0x1E20000, 384 bytes: S3's ten declared rows
;;   $MARKS3N  0x1E20400, 2 x 52 bytes: S3's marks
;;   $SET3     0x1E21000, 64 bytes: S3c's closed set or nucleus
;;   $CURVE4   0x1E30000, 16,384 bytes, and $EXP4 0x1E34000, 2,112 bytes: S4's curves and the exponential's table
;; This tier and S4e stand on pages 1,792 to 2,047. The pages before them are unused and kept.

;; 2,048 pages = 1,792 + 256. The regions below end 16,757,104 bytes into the 256 pages' 16,777,216.
(memory (export "memory") 2048 2048)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; ---------------------------------------------------------------------------------------------
;; S4e's globals

;; The limits of one molecule alone, S4e's own: ten orbitals, ten nuclei, 252 strings a spin, 63,504 determinants.
;; e_atom and e_solve refuse past them, and no call of this tier runs either, so they are not raised here.
(global $ORBS4E  i32 (i32.const 10))
(global $NUCS4E  i32 (i32.const 10))
(global $STRS4E  i32 (i32.const 252))
(global $DETS4E  i32 (i32.const 63504))

;; As S4e has them: $H4E 4,096 bytes, $TRI4E in it; $NUC4E 512; $TAB4E 1,088; $BOYS4E 56,592, $BASE4E behind it.
(global $H4E     i32 (i32.const 0x7000000))
(global $TRI4E   i32 (i32.const 0x7000800))
(global $NUC4E   i32 (i32.const 0x7001000))
(global $TAB4E   i32 (i32.const 0x7001200))
(global $BOYS4E  i32 (i32.const 0x7001640))
(global $BASE4E  i32 (i32.const 0x700EEA0))

;; Longer than S4e's: at the most 12 shells and 78 pairs of them, and 21 orbitals are 231 pairs, 232 numbers a row.
;; $SHL4E 192 bytes. $PAIR4E 7,488. $ROWS4E 54,768, at six nuclei of one shell and three of two. $ONE4E 11,136.
;; $TWO4E 428,736: this tier's stage 1.
(global $SHL4E   i32 (i32.const 0x700F380))
(global $PAIR4E  i32 (i32.const 0x700F440))
(global $ROWS4E  i32 (i32.const 0x7011180))
(global $ONE4E   i32 (i32.const 0x701E780))
(global $TWO4E   i32 (i32.const 0x7021300))

;; One molecule's, each as long as S4e has it and 0x6E000 bytes past where S4e has it. The scratch $R4E, $SX4E, $XS4E,
;; $ACC4E, $SUM4E and $F4E serve the integrals here too.
(global $MEAN4E  i32 (i32.const 0x708A380))
(global $ORB4E   i32 (i32.const 0x70903C0))
(global $HALF4E  i32 (i32.const 0x7090700))
(global $OVER4E  i32 (i32.const 0x7096740))
(global $MASKA4E i32 (i32.const 0x709C940))
(global $MASKB4E i32 (i32.const 0x709CD40))
(global $MOVEA4E i32 (i32.const 0x709D140))
(global $MOVEB4E i32 (i32.const 0x70A9640))
(global $PQ4E    i32 (i32.const 0x70B5B40))
(global $SIDE4E  i32 (i32.const 0x70B5C00))
(global $FA4E    i32 (i32.const 0x70C2540))
(global $FB4E    i32 (i32.const 0x70DDE40))
(global $FT4E    i32 (i32.const 0x70F9740))
(global $OWN4E   i32 (i32.const 0x712F980))
(global $X4E     i32 (i32.const 0x72A3B00))
(global $HX4E    i32 (i32.const 0x731FD80))
(global $W4E     i32 (i32.const 0x739C000))
(global $HW4E    i32 (i32.const 0x7418280))
(global $P4E     i32 (i32.const 0x7494500))
(global $HP4E    i32 (i32.const 0x7510780))
(global $Z4E     i32 (i32.const 0x758CA00))
(global $SG4E    i32 (i32.const 0x75D1880))
(global $DENS4E  i32 (i32.const 0x7616700))
(global $R4E     i32 (i32.const 0x76168C0))
(global $SX4E    i32 (i32.const 0x7616B00))
(global $XS4E    i32 (i32.const 0x7617500))
(global $ACC4E   i32 (i32.const 0x7617A00))
(global $SUM4E   i32 (i32.const 0x7618200))
(global $SQ4E    i32 (i32.const 0x76184C0))
(global $LOW4E   i32 (i32.const 0x7618800))
(global $EIG4E   i32 (i32.const 0x7618B40))
(global $VEC4E   i32 (i32.const 0x7618E80))
(global $FOCK4E  i32 (i32.const 0x7619040))
(global $TRN4E   i32 (i32.const 0x7619200))
(global $LINE4E  i32 (i32.const 0x76193C0))
(global $FAR4E   i32 (i32.const 0x7619440))
(global $PLACE4E i32 (i32.const 0x761A5C0))
(global $LEVEL4E i32 (i32.const 0x761B5C0))
(global $EN4E    i32 (i32.const 0x761BDC0))
(global $F4E     i32 (i32.const 0x761BE40))

;; ---------------------------------------------------------------------------------------------
;; This tier's globals

;; The limits of the three together: nine nuclei, 21 orbitals.
(global $NUCS4T  i32 (i32.const 9))
(global $ORBS4T  i32 (i32.const 21))

;; The sizes the layouts name, as triple4.rs names them. A part is one side, two or three. It has n functions, o
;; filled orbitals, v = n - o empty ones, np = n (n + 1) / 2, m = o v, oo = o o, vv = v v. st, sp, ms, os and vs are
;; n, np, m, oo and vv rounded up to even. A pair (i a) stands at i v + a, a pair (k l) at k o + l, a pair (c d) at
;; c v + d, a pair i >= j without order at i (i + 1) / 2 + j. A place past a row's last number holds 0. Every region
;; starts at a multiple of 64.

;; $H4T 512 bytes: the header.
;;   The readings: atoms i32 @0, electrons @4, orbitals @8, sweeps @12, turns @16, refusals @20, why @24; resid f64
;;   @32; the third f64 @40; the bending 3 f64 @48; the mean field's energies of A, B, C, AB, AC, BC and ABC 7 f64
;;   @72; the energies of the same @128. The bytes of the 13 stages as the last solve left them, 13 i32 @192.
;;   The part in hand: n i32 @256, the bytes of st numbers @260, np @264, the bytes of sp @268, o @272, v @276, m
;;   @280, the bytes of ms @284, oo @288, the bytes of os @292, vv @296, the bytes of vs @300, the pairs i >= j of
;;   filled orbitals @304. Its solve: sweeps i32 @308, turns @312, resid f64 @320, the mean field's energy @328, the
;;   energy @336. All parts of one call: sweeps i32 @344, turns @348, resid f64 @352.
;;   All sides: the functions i32 @360, the bytes of a row over their pairs @364.
;; $SIDE4T 960 bytes, 320 a side: its atoms i32 @0, its electrons @4; from @32 its nuclei, 32 bytes each, as $NUC4E
;;   has them.
;; $TRI4T 2,688 bytes, 21 rows of 32 i32: the place of the pair (i, j) in a packed triangle.
;; $FSIDE4T 84 bytes: a function's side, i32. $START4T 168: the electrons its atom alone has in it, f64.
;; $ONE4T stage 0, 14,848 bytes: eight triangles of a row's bytes: overlap, kinetic energy, the attraction to side 0's
;;   nuclei, to side 1's, to side 2's, the moments of x, y and z.
(global $H4T     i32 (i32.const 0x761C000))
(global $SIDE4T  i32 (i32.const 0x761C200))
(global $TRI4T   i32 (i32.const 0x761C5C0))
(global $FSIDE4T i32 (i32.const 0x761D040))
(global $START4T i32 (i32.const 0x761D0C0))
(global $ONE4T   i32 (i32.const 0x761D180))

;; The part in hand over its functions.
;; $WHO4T 84 bytes: a function's index among those of all sides, i32. $AT4T 924: eight times the place there of each
;; pair of the part's functions, i32.
;; $HONE4T, $DENS4T and $F4T 1,856 bytes each, packed triangles: the one-electron numbers with the field in them, the
;; density, the mean field.
;; $ORB4T stage 2, 3,872 bytes: n rows of st f64, an orbital a row, lowest first, then a row of the levels.
;; $LOW4T, $EIG4T, $TRN4T and $SQ4T 3,696 bytes each, n rows of st: the overlap's factor, the mean field over the
;; orbitals, that turned halfway, and the mean field over the functions.
(global $WHO4T   i32 (i32.const 0x7620B80))
(global $AT4T    i32 (i32.const 0x7620C00))
(global $HONE4T  i32 (i32.const 0x7620FC0))
(global $DENS4T  i32 (i32.const 0x7621700))
(global $F4T     i32 (i32.const 0x7621E40))
(global $ORB4T   i32 (i32.const 0x7622580))
(global $LOW4T   i32 (i32.const 0x76234C0))
(global $EIG4T   i32 (i32.const 0x7624340))
(global $TRN4T   i32 (i32.const 0x76251C0))
(global $SQ4T    i32 (i32.const 0x7626040))

;; What a turn sums before the residuals, f64. $FOV4T, $UF4T, $UB4T and $UA4T 896 bytes each, a number a pair (i a):
;; f_kc, and the three products with U of the singles' residual. $ROW4T 896: a row of tau. $QM4T, $PM4T and $PP4T
;; 3,536 each: q_kj, P_bc and what P loses.
;; $ENS4T 128 bytes, scratch: the energies of a call's parts.
(global $FOV4T   i32 (i32.const 0x7626EC0))
(global $UF4T    i32 (i32.const 0x7627240))
(global $UB4T    i32 (i32.const 0x76275C0))
(global $UA4T    i32 (i32.const 0x7627940))
(global $ROW4T   i32 (i32.const 0x7627CC0))
(global $QM4T    i32 (i32.const 0x7628040))
(global $PM4T    i32 (i32.const 0x7628E40))
(global $PP4T    i32 (i32.const 0x7629C40))
(global $ENS4T   i32 (i32.const 0x762AA40))

;; The part's repulsion. $TWO4T 428,736 bytes, np rows of sp f64, over its functions; $MEAN4T, the same shape: the
;; mean field's matrix; $HALF4T: the overlap in its first row while the orbitals are laid, then the repulsion turned
;; halfway; $OVER4T stage 3: (pq|rs), a row a pair rs.
;; $WIDA4T and $WIDB4T 818,496 bytes each, n n rows of sp f64: the two tables of a quarter's turn.
(global $TWO4T   i32 (i32.const 0x762B000))
(global $MEAN4T  i32 (i32.const 0x7693B00))
(global $HALF4T  i32 (i32.const 0x76FC600))
(global $OVER4T  i32 (i32.const 0x7765100))
(global $WIDA4T  i32 (i32.const 0x77CDC00))
(global $WIDB4T  i32 (i32.const 0x7895980))

;; The amplitudes and the integrals over the orbitals in the orders a turn reads, each at its longest over every part
;; the limits let stand. They are 6,935,504 bytes together.
;; $K4T, $KX4T, $L4T, $YL4T, $JX4T 96,800 bytes each, [ia][jb], m rows of ms: (ia|jb); (ib|ja); 2(ia|jb) - (ib|ja);
;;   2(ia|jb) - (ij|ab); (ij|ab).
;; $A4T, $AL4T 163,840 each, [ki][lc], oo rows of ms: (ki|lc); 2(ki|lc) - (kc|li). $AC4T 163,840, [ci][kl], v o rows
;;   of os: (kc|li).
;; $B4T, $BL4T, $D4T 153,664 each, [ab][kc], vv rows of ms: (ab|kc); 2(ab|kc) - (ac|kb); (bc|ka).
;; $BK4T 153,664, [k][cdb], o rows of v vv: (kc|bd). $JL4T 97,600, [lj][ca], oo rows of vs: (lj|ac).
;; $O4T 672,000, [i>=j][kl], rows of os: (ki|lj). $KK4T 97,600, [cd][kl], vv rows of os: (kc|ld). $VB4T 307,328,
;;   [cd][ab], vv rows of vs: (ac|bd).
;; $DEN4T 880: the filled level less the empty one, a number a pair (i a); -1 past them.
(global $K4T     i32 (i32.const 0x795D700))
(global $KX4T    i32 (i32.const 0x7975140))
(global $L4T     i32 (i32.const 0x798CBC0))
(global $YL4T    i32 (i32.const 0x79A4600))
(global $JX4T    i32 (i32.const 0x79BC080))
(global $A4T     i32 (i32.const 0x79D3AC0))
(global $AL4T    i32 (i32.const 0x79FBB00))
(global $AC4T    i32 (i32.const 0x7A23B00))
(global $B4T     i32 (i32.const 0x7A4BB40))
(global $BL4T    i32 (i32.const 0x7A71380))
(global $D4T     i32 (i32.const 0x7A96C00))
(global $BK4T    i32 (i32.const 0x7ABC440))
(global $JL4T    i32 (i32.const 0x7AE1CC0))
(global $O4T     i32 (i32.const 0x7AF9A00))
(global $KK4T    i32 (i32.const 0x7B9DB40))
(global $VB4T    i32 (i32.const 0x7BB5880))
(global $DEN4T   i32 (i32.const 0x7C00940))

;; $T4T 97,680: stage 4, the singles, a row of ms f64, then stage 5, the doubles, [ia][jb]. $R4T, the same shape:
;;   stage 6, their residuals. $NEG4T 880: the singles with their sign turned.
;; $Q4T, $U4T, $HT4T, $QH4T 96,800 each, [ia][jb]: Q, U, H and -Q/2. $TAU4T 97,600, [kl][ab], oo rows of vs: tau.
;; $Y4T stage 7, $X4T stage 8, $Z4T stage 9, $S4T stage 10: 96,800 each, [ia][jb].
;; $AD4T 163,840, [ki][lc]: A; $AX4T, the same numbers as [il][kc].
;; $NA4T 153,664, [bj][ca], v o rows of vs: -t_l^b (lj|ac). $NB4T 1,280,000, [ij][kl], oo rows of os: t_i^c (kc|lj).
;;   $NC4T 307,328, [a][cdb], v rows of v vv: -t_k^a (kc|bd).
;; $W4T stage 11, 672,000, [i>=j][kl], rows of os: W. $VL4T 307,328, [cd][ab], vv rows of vs: V.
;; $LA4T stage 12, 53,680, [i>=j][ab], rows of vs: the two ladders.
(global $T4T     i32 (i32.const 0x7C00CC0))
(global $R4T     i32 (i32.const 0x7C18AC0))
(global $NEG4T   i32 (i32.const 0x7C30880))
(global $Q4T     i32 (i32.const 0x7C30C40))
(global $U4T     i32 (i32.const 0x7C48680))
(global $HT4T    i32 (i32.const 0x7C60100))
(global $QH4T    i32 (i32.const 0x7C77B40))
(global $TAU4T   i32 (i32.const 0x7C8F5C0))
(global $Y4T     i32 (i32.const 0x7CA7300))
(global $X4T     i32 (i32.const 0x7CBED80))
(global $Z4T     i32 (i32.const 0x7CD67C0))
(global $S4T     i32 (i32.const 0x7CEE240))
(global $AD4T    i32 (i32.const 0x7D05C80))
(global $AX4T    i32 (i32.const 0x7D2DCC0))
(global $NA4T    i32 (i32.const 0x7D55CC0))
(global $NB4T    i32 (i32.const 0x7D7B540))
(global $NC4T    i32 (i32.const 0x7EB3D40))
(global $W4T     i32 (i32.const 0x7EFEE00))
(global $VL4T    i32 (i32.const 0x7FA2F00))
(global $LA4T    i32 (i32.const 0x7FEDFC0))
