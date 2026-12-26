;; 00_memory.wat of the module that solves two molecules together, kernel_s4p.wasm (briefs/PAIR.md, B1 and B2).
;; Hand-written. The module is this fragment; the six kernel_s4e.wasm has after its own memory, all unchanged: S3's
;; src/95_nucleus3.wat and src/96_table3n.wat, S3c's src_s3c/95c_closed3.wat, S4's src/98_table4.wat, and S4e's
;; src_s4e/97e_exact4.wat and src_s4e/98e_table4e.wat; and 97p_pair4.wat.
;; The addresses under 0x7000000 are kernel.wasm's, and $H4E to $BASE4E are kernel_s4e.wasm's. S4e's other regions
;; hold what they hold there, as src_s4e/00_memory.wat lays it out, and stand where this map puts them: the integrals
;; are formed here over two molecules at once, 14 orbitals and 20 nuclei. The comments below give each its length.
;;   $LEDGER   0x10000, 256 x 32 bytes: S0's shared ledger, written by S3's n_assemble
;;   $NUC3     0x1E20000, 384 bytes: S3's ten declared rows
;;   $MARKS3N  0x1E20400, 2 x 52 bytes: S3's marks
;;   $SET3     0x1E21000, 64 bytes: S3c's closed set or nucleus
;;   $CURVE4   0x1E30000, 16,384 bytes, and $EXP4 0x1E34000, 2,112 bytes: S4's curves and the exponential's table
;; This tier and S4e stand on pages 1,792 to 2,856. The pages before them are unused and kept.

;; 2,857 pages = 1,792 + 1,065. The regions below and their scratch end 69,786,288 bytes into the 1,065 pages'
;; 69,795,840.
(memory (export "memory") 2857 2857)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; ---------------------------------------------------------------------------------------------
;; S4e's globals

;; The limits of one molecule alone, S4e's own: ten orbitals, ten nuclei, 252 strings a spin, 63,504 determinants.
;; e_atom and e_solve refuse past them, and p_solve takes no larger molecule, so they are not raised here.
(global $ORBS4E  i32 (i32.const 10))
(global $NUCS4E  i32 (i32.const 10))
(global $STRS4E  i32 (i32.const 252))
(global $DETS4E  i32 (i32.const 63504))

;; $H4E 4,096 bytes, the header, $TRI4E in it; the 512 bytes after it are cleared by e_init, and nothing stands there.
;; $TAB4E 1,088, 98e_table4e.wat's. $BOYS4E 56,592, stage 0, $BASE4E behind it.
(global $H4E     i32 (i32.const 0x7000000))
(global $TRI4E   i32 (i32.const 0x7000800))
(global $TAB4E   i32 (i32.const 0x7001200))
(global $BOYS4E  i32 (i32.const 0x7001640))
(global $BASE4E  i32 (i32.const 0x700EEA0))

;; Longer than S4e's: 14 orbitals are 105 pairs of them, 106 numbers a row, and at the most 14 shells and 105 pairs of
;; shells, of 39,760 bytes of rows where every shell is a hydrogen's.
;; $NUC4E 640 bytes, 20 nuclei. $SHL4E 224. $PAIR4E 10,080. $ROWS4E 39,760. $ONE4E 5,088. $TWO4E 89,040. $ORB4E 1,568.
;; $HALF4E 89,040. $OVER4E 89,888: this tier's stage 1. $MEAN4E 24,640, one molecule's as before.
(global $NUC4E   i32 (i32.const 0x700F380))
(global $SHL4E   i32 (i32.const 0x700F600))
(global $PAIR4E  i32 (i32.const 0x700F700))
(global $ROWS4E  i32 (i32.const 0x7011E80))
(global $ONE4E   i32 (i32.const 0x701BA00))
(global $TWO4E   i32 (i32.const 0x701CE00))
(global $MEAN4E  i32 (i32.const 0x7032A00))
(global $ORB4E   i32 (i32.const 0x7038A40))
(global $HALF4E  i32 (i32.const 0x7039080))
(global $OVER4E  i32 (i32.const 0x704EC80))

;; One molecule's strings, fields, matrices and state, as long as S4e has them: $MASKA4E and $MASKB4E 1,008 bytes,
;; $MOVEA4E and $MOVEB4E 50,400, $PQ4E 180, $SIDE4E 50,400, $FA4E and $FB4E 112,896, $FT4E 221,760, $OWN4E 1,524,096,
;; the six vectors 508,032 each and 640 bytes apart in a page of 4,096, $Z4E 282,240, $SG4E 39,608, $DENS4E 448.
(global $MASKA4E i32 (i32.const 0x7064BC0))
(global $MASKB4E i32 (i32.const 0x7064FC0))
(global $MOVEA4E i32 (i32.const 0x70653C0))
(global $MOVEB4E i32 (i32.const 0x70718C0))
(global $PQ4E    i32 (i32.const 0x707DDC0))
(global $SIDE4E  i32 (i32.const 0x707DE80))
(global $FA4E    i32 (i32.const 0x708A380))
(global $FB4E    i32 (i32.const 0x70A5C80))
(global $FT4E    i32 (i32.const 0x70C1580))
(global $OWN4E   i32 (i32.const 0x70F77C0))
(global $X4E     i32 (i32.const 0x726B940))
(global $HX4E    i32 (i32.const 0x72E7BC0))
(global $W4E     i32 (i32.const 0x7363E40))
(global $HW4E    i32 (i32.const 0x73E00C0))
(global $P4E     i32 (i32.const 0x745C340))
(global $HP4E    i32 (i32.const 0x74D85C0))
(global $Z4E     i32 (i32.const 0x7554640))
(global $SG4E    i32 (i32.const 0x75994C0))
(global $DENS4E  i32 (i32.const 0x75A2F80))

;; S4e's scratch. Longer for the integrals over 14 orbitals: $SQ4E 1,568 bytes, $VEC4E 848, $LINE4E 112, and $FAR4E
;; 11,872. As S4e has them: $R4E 560, $SX4E 2,560, $XS4E 1,280, $ACC4E 2,048, $SUM4E 688, $LOW4E 800, $EIG4E 800,
;; $FOCK4E and $TRN4E 448, $PLACE4E 4,096, $LEVEL4E 2,016, $EN4E 88, $F4E 80. This tier leaves its sums in $LINE4E and
;; its 3 x 3 in $EIG4E, as S4e does.
(global $R4E     i32 (i32.const 0x75A3140))
(global $SX4E    i32 (i32.const 0x75A3380))
(global $XS4E    i32 (i32.const 0x75A3D80))
(global $ACC4E   i32 (i32.const 0x75A4280))
(global $SUM4E   i32 (i32.const 0x75A4A80))
(global $SQ4E    i32 (i32.const 0x75A4D40))
(global $LOW4E   i32 (i32.const 0x75A5380))
(global $EIG4E   i32 (i32.const 0x75A56C0))
(global $VEC4E   i32 (i32.const 0x75A5A00))
(global $FOCK4E  i32 (i32.const 0x75A5D80))
(global $TRN4E   i32 (i32.const 0x75A5F40))
(global $LINE4E  i32 (i32.const 0x75A6100))
(global $FAR4E   i32 (i32.const 0x75A6180))
(global $PLACE4E i32 (i32.const 0x75A9000))
(global $LEVEL4E i32 (i32.const 0x75AA000))
(global $EN4E    i32 (i32.const 0x75AA800))
(global $F4E     i32 (i32.const 0x75AA880))

;; ---------------------------------------------------------------------------------------------
;; This tier's globals

;; The limits of a pair: 14 orbitals, and 1,001 = 14!/(10! 4!) strings a spin.
(global $ORBS4P  i32 (i32.const 14))
(global $STRS4P  i32 (i32.const 1001))

;; Bytes from one row of a table to the next: 1,008 f64, twelve columns a turn and the last twelve whole.
(global $WIDE4P  i32 (i32.const 8064))

;; $H4P 256 bytes: the header.
;;   The readings of the last solve that stood: atoms i32 @0, electrons @4, strings @8, dets @12, passes @16; refusals
;;   i32 @20, why @24; E_A, E_B, E_es, E_HL, E_no and E f64 @32 to @72; the four steps f64 @80 to @104; resid @112,
;;   norm @120.
;;   The solve in hand: the bytes of stages 0 to 5, i32 @128 to @148, 0 where it did not reach the stage; the first
;;   molecule's orbitals na i32 @152, the pair's n @156, the first's electrons a spin ka @160, the pair's k @164;
;;   where the strings' three parts end, n0 @168, n1 @172, ns @176; where those of one electron more end, h0 @180, h1
;;   @184, hs @188; the entries of a row of $OWN4P ne @192; the ends of the steps in $FORTH4P @196 and in $BACK4P
;;   @200.
;;   What the states leave: the energies without the nuclei of the product f64 @208, of the lowest with no crossing
;;   @216, of the last state taken @224; the last residual @232; the product's length @240; the passes with no
;;   crossing i32 @248, over every string @252. $p_lay_owed leaves its sum @208 until the product's energy takes the
;;   place.
;; $SIDE4P 128 bytes, 64 a molecule: its atoms i32 @0, its electrons @4, its orbitals @8, the bytes of a row of its
;;   orbitals @12, its strings a spin @16, the bytes of a row of its state @20, its energy f64 @24.
;; $NUC4P 640 bytes, 320 a molecule, 32 a nucleus: x, y, z f64 @0 @8 @16, its charge i32 @24.
(global $H4P     i32 (i32.const 0x75AA900))
(global $SIDE4P  i32 (i32.const 0x75AAA00))
(global $NUC4P   i32 (i32.const 0x75AAA80))

;; What each molecule alone leaves, the first's half and then the second's.
;; $PULL4P 896 bytes: its functions' attraction to its own nuclei, a packed triangle of f64 at the most 56 long.
;; $ORB4P 1,600 bytes: its orbitals over its functions, as $ORB4E has them.
;; $DENS4P 896 bytes: its density, a packed triangle. $STATE4P 1,016,064 bytes: its state, a row a string.
(global $PULL4P  i32 (i32.const 0x75AAD00))
(global $ORB4P   i32 (i32.const 0x75AB080))
(global $DENS4P  i32 (i32.const 0x75AB6C0))
(global $STATE4P i32 (i32.const 0x75ABA40))

;; $LOW4P stage 0, 1,568 bytes: the triangle, a row of st f64 an orbital of the second molecule: what it shares with
;;   each of the pair's orbitals before it, then its own length past them; 0 from there on.
;; Stage 1 is S4e's $OVER4E: the integrals over the pair's orbitals, np + 1 rows of sp f64.
(global $LOW4P   i32 (i32.const 0x76A3B40))

;; The strings.
;; $MASK4P 4,004 bytes: their masks, i32, a bit an orbital: those with ka electrons in the first molecule's orbitals,
;;   those with more, those with fewer, each part rising.
;; $AT4P 65,536 bytes: a string's index by its mask, i32, -1 where no string stands.
;; $LEFT4P 80,080 bytes: the strings of one electron more, those with more than ka electrons in the first's orbitals,
;;   those with ka, those with fewer, each part rising; k + 1 places a string, from its lowest orbital up, 8 bytes
;;   each: the string that is left without the place's electron i32 @0, the place's orbital i32 @4.
(global $MASK4P  i32 (i32.const 0x76A4180))
(global $AT4P    i32 (i32.const 0x76A5140))
(global $LEFT4P  i32 (i32.const 0x76B5140))

;; The one-spin matrix by its entries, ne a row, a row a string, an entry's string rising in a row.
;; $OWN4P stage 2, 2,490,488 bytes: the entries, f64. $WHO4P 1,245,244 bytes: the address in $PAN4P of the row of the
;;   string an entry stands at, i32. $CUT4P 4,004 bytes: the entry, counted from the first of all, at which a row's
;;   strings leave the first two parts, i32.
(global $OWN4P   i32 (i32.const 0x76C8A40))
(global $WHO4P   i32 (i32.const 0x7928AC0))
(global $CUT4P   i32 (i32.const 0x7A58B00))

;; The change from the molecules' orbitals to the pair's, and its transpose, as steps on the rows of twelve columns.
;; $FORTH4P 458,496 bytes and $BACK4P 412,800 bytes: a step 16 bytes, the place of its row in $PAN4P in bytes i32 @0,
;;   the bytes of its sources i32 @4, the row's own factor f64 @8; then its sources, 16 bytes each: how far the
;;   source's row stands from the step's in bytes i32 @0, its factor f64 @8.
(global $FORTH4P i32 (i32.const 0x7A59AC0))
(global $BACK4P  i32 (i32.const 0x7AC99C0))

;; What a pass lays out.
;; $PAN4P 96,096 bytes: twelve columns of a table side by side, a row 96 bytes. The shears work there too.
;; $G4P 144,288 bytes: the rows of the table a string of one more names, a row a column of the table, 48, 96 or 144
;;   bytes, a number a place. $Z4P 144,288 bytes, the same shape: what its blocks give back.
;; $U4P 211,680 bytes: the integrals over its orbitals: a block a pair rs of orbitals, a row a place q, a number a
;;   place p.
(global $PAN4P   i32 (i32.const 0x7B2E640))
(global $G4P     i32 (i32.const 0x7B45DC0))
(global $Z4P     i32 (i32.const 0x7B69180))
(global $U4P     i32 (i32.const 0x7B8C540))

;; The packed states: a symmetric table's half, row i the numbers at (i, 0) to (i, i), those off the diagonal times
;; sqrt(2), and a 0 past them where i is even.
;; $X4P, $HX4P, $W4P, $HW4P, $P4P, $HP4P and $DIAG4P 4,016,016 bytes each, over every string: stage 5, the state, and
;;   what the Hamiltonian makes of it; the next direction and the same of it; the last step and the same of it; the
;;   diagonal, its numbers as they are. Each starts 640 bytes further into a page of 4,096 than the one before.
;; $MX4P, $MW4P, $MP4P, $PROD4P and $STAY4P 1,020,096 bytes each, over the members: what the metric makes of the
;;   state, of the direction and of the step; stage 3, the product; stage 4, the lowest state with no crossing.
(global $X4P     i32 (i32.const 0x7BC0040))
(global $HX4P    i32 (i32.const 0x7F952C0))
(global $W4P     i32 (i32.const 0x836A540))
(global $HW4P    i32 (i32.const 0x873F7C0))
(global $P4P     i32 (i32.const 0x8B14A40))
(global $HP4P    i32 (i32.const 0x8EE9CC0))
(global $DIAG4P  i32 (i32.const 0x92BEF40))
(global $MX4P    i32 (i32.const 0x9693700))
(global $MW4P    i32 (i32.const 0x978C980))
(global $MP4P    i32 (i32.const 0x9885C00))
(global $PROD4P  i32 (i32.const 0x997ECC0))
(global $STAY4P  i32 (i32.const 0x9A77D80))

;; The tables. $TC4P, $TX4P and $TY4P 8,072,064 bytes each, 1,001 rows of $WIDE4P: a state, what a pass makes of it,
;; and the one that a table is written across into.
(global $TC4P    i32 (i32.const 0x9B70E40))
(global $TX4P    i32 (i32.const 0xA3239C0))
(global $TY4P    i32 (i32.const 0xAAD6540))

;; Scratch. Nothing here outlives the call that writes it, but for what $p_lay_one lays for $p_lay_level.
;; $BC4P and $BY4P 2,016 bytes each: a block of the state and what it gives, 14 rows of 144 bytes. $PLACE4P 784: the
;; place of each two of a string's orbitals in a row of integrals, in bytes, i32. $ROOM4P 4,004: a row's next free
;; entry, i32. $LONE4P 8,008: each string's own energy, f64. $GS4P and $HS4P 840 each: a packed triangle, what the
;; pass owes the one-electron numbers, and their sum. $F4P 112: 14 f64, an orbital's overlap with the first molecule's
;; functions or a string's field; or 14 i32, the bytes before the block of each of a string's orbitals in $U4P.
(global $BC4P    i32 (i32.const 0xB2890C0))
(global $BY4P    i32 (i32.const 0xB2898C0))
(global $PLACE4P i32 (i32.const 0xB28A0C0))
(global $ROOM4P  i32 (i32.const 0xB28A400))
(global $LONE4P  i32 (i32.const 0xB28B3C0))
(global $GS4P    i32 (i32.const 0xB28D340))
(global $HS4P    i32 (i32.const 0xB28D6C0))
(global $F4P     i32 (i32.const 0xB28DA40))
