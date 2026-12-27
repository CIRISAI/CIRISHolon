;; =====================================================================================================
;; 01_amps.wat -- tier S4n, where the amplitudes stand in memory.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of the second half of kernel_s4n.wasm (briefs/NATURAL.md, B1): one global a region of
;;   97c_amps4.wat. The first half's map is 00_memory.wat. That map ends before 0xAD000000 and this one starts there,
;;   so no region is in both.
;;
;; WHAT DIFFERS FROM S4B'S MAP (src_s4b/01_amps.wat).
;;   Two waters have 8 filled orbitals that are not frozen, and 174 empty ones in aug-cc-pVTZ; one in the functions
;;   of both has 4 and 179. S4b has room for 15 and 108. So the regions that grow with the filled are shorter and
;;   those that grow with the empty are longer, and every region starts at another place, over 0x80000000. The names,
;;   their order and every layout are S4b's.
;;
;; WHY IT EXISTS. 97c_amps4.wat finds its memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97c_amps4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/NATURAL.md, B1; engine/kernel/briefs/WIDE.md, B6 and B7, for the layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/amps4.rs, `Work`, whose head gives each array's layout.
;;
;; MEMORY IT OWNS.
;;   0xAD000000 to 0xDD2EC8C0, 808,372,416 bytes at the limits. 56,623 pages of memory hold the whole:
;;   3,710,844,928 bytes, 14,144 past the last region. An address here is over 0x80000000: no text takes it as a
;;   signed number.
;;   Each region starts on a multiple of 64 and has the length that it has at the limits: o = 8 filled orbitals, v =
;;   180 empty, m = 184 together, for a solve has no more functions. A smaller solve takes the front of each. The
;;   lengths below are in bytes.
;;   The letters: ov = o v, oo = o o, vv = v v, nij = o (o + 1) / 2, nk = o (o - 1) / 2, nv = v (v + 1) / 2, nx = ov +
;;   nij vv; a size with a 4 after it is rounded up to a multiple of 4.
;;
;; CALLS. none. CALLED BY. 97c_amps4.wat; 97n_natural4.wat reads the five readings of $HA4. EXPORTS. none.
;; CERTIFIED. engine/kernel/S4N_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; the limits of a solve: 8 filled orbitals that are not frozen, 180 empty
(global $FILLA4  i32 (i32.const 8))
(global $VOIDA4  i32 (i32.const 180))

;; $HA4 256 bytes: the header.
;;   What the last solve answers: second order's energy f64 @0, CCSD's whole correlation @8, what the triples add @16,
;;   hartree; the cycles i32 @24, the code @28.
;;   The solve in hand: its reach i32 @32, o @36, v @40, m @44, ov @48, oo @52, vv @56, nij @60, nk @64, nv @68, nx
;;   @72; its levels @76 and its square G @80, addresses; the bytes of o numbers @84, of v @88, of ov @92, of vv @96,
;;   of nx @100, of a row of G @104; the slot of $MIXA4 that the cycle in hand fills @108, an address; the sets of
;;   the triples @112; v4 @116 and vv4 @120, in numbers.
(global $HA4     i32 (i32.const 0xAD000000))

;; Twelve squares of ov by ov, 16,588,800 each. A row is an orbital i and an empty a, a place another such pair.
;; $K1A4 (ia|jb); $KXA4 (ib|ja); $KLA4 2(ia|jb) - (ib|ja); $KMA4 (ki|ac) at row ia, place kc.
;; $TA4 the doubles t_ij^ab; $TXA4 t_ij^ba; $UA4 2 t_ij^ab - t_ij^ba.
;; $XRA4 X; $YRA4 half of Y, then Z; $SA4 this step's part of S; $ARA4 a ring's left side, then t_kl^ab + t_k^a t_l^b
;; at row kl, place ab; $EA4 t_i^d (ad|kc) at row kc, place ia.
(global $K1A4    i32 (i32.const 0xAD000100))
(global $KXA4    i32 (i32.const 0xADFD2100))
(global $KLA4    i32 (i32.const 0xAEFA4100))
(global $KMA4    i32 (i32.const 0xAFF76100))
(global $TA4     i32 (i32.const 0xB0F48100))
(global $TXA4    i32 (i32.const 0xB1F1A100))
(global $UA4     i32 (i32.const 0xB2EEC100))
(global $XRA4    i32 (i32.const 0xB3EBE100))
(global $YRA4    i32 (i32.const 0xB4E90100))
(global $SA4     i32 (i32.const 0xB5E62100))
(global $ARA4    i32 (i32.const 0xB6E34100))
(global $EA4     i32 (i32.const 0xB7E06100))

;; $KNA4 737,280: (ki|lc), oo rows of ov. $KOA4 32,768: (ki|lj), oo rows of oo.
;; $XA4 9,342,720: the amplitudes, stage 1: ov singles, then vv doubles a pair i >= j.
;; $MIXA4 398,499,840: eight results of nx numbers and their eight steps; under the triples fx, o m vv4 numbers, and
;; tp, oo v4 m.
(global $KNA4    i32 (i32.const 0xB8DD8100))
(global $KOA4    i32 (i32.const 0xB8E8C100))
(global $XA4     i32 (i32.const 0xB8E94100))
(global $MIXA4   i32 (i32.const 0xB977D000))

;; $HKA4 737,280: a row kij of v: (ki|jb) with i and j turned by the singles, and the ladder's rows with one place
;; filled. $W4A4 18,432: nij rows of oo, the bracket of t_kl^ab.
;; $SIDEA4 47,692,800: (kd|ac) of one k, a row of nv a d; in the ladder (pc|qd) of one p, [q/4][c][d][q & 3].
;; $PLUSA4 4,691,520 and $MINUSA4 3,648,960: the ladder's right sides, [ij/4][cd][ij & 3].
;; $VPA4 and $VMA4 521,280 each: four rows of its left sides, [cd][q & 3].
;; $TMPA4 1,042,560: small products.
(global $HKA4    i32 (i32.const 0xD1387000))
(global $W4A4    i32 (i32.const 0xD143B000))
(global $SIDEA4  i32 (i32.const 0xD143F800))
(global $PLUSA4  i32 (i32.const 0xD41BB400))
(global $MINUSA4 i32 (i32.const 0xD4634A40))
(global $VPA4    i32 (i32.const 0xD49AF800))
(global $VMA4    i32 (i32.const 0xD4A2EC40))
(global $TMPA4   i32 (i32.const 0xD4AAE080))

;; $PAKA4 262,144 and $PBKA4 524,288: the packed sides of a product, 256 rows and 512 columns of 128 terms. The kernel
;; packs 32 rows at once and takes the front of $PAKA4.
(global $PAKA4   i32 (i32.const 0xD4BAC900))
(global $PBKA4   i32 (i32.const 0xD4BEC900))

;; $WPA4, $WOA4, $WQA4 46,656,000 each: cubes of v a side, a set of the triples. $SETSA4 896: the energy of each
;; set, stage 3, 56 = 8 x 7 x 6 / 6 of three orbitals and 56 = 8 x 7 with two alike.
(global $WPA4    i32 (i32.const 0xD4C6C900))
(global $WOA4    i32 (i32.const 0xD78EB300))
(global $WQA4    i32 (i32.const 0xDA569D00))
(global $SETSA4  i32 (i32.const 0xDD1E8700))

;; The small arrays. $JOVA4 11,520, [k][c]; $JOOA4 512, [k][i]; $JVVA4 259,200, [a][c]; $KVA4 and $PVA4 259,200 each,
;; [b][c]; $QOA4 512, [k][j]; $RAA4 11,520, the singles, [a][i]; $SQA4 259,200, one square of v by v; $GRAMA4 512, the
;; products of the eight steps.
(global $JOVA4   i32 (i32.const 0xDD1E8A80))
(global $JOOA4   i32 (i32.const 0xDD1EB780))
(global $JVVA4   i32 (i32.const 0xDD1EB980))
(global $KVA4    i32 (i32.const 0xDD22AE00))
(global $PVA4    i32 (i32.const 0xDD26A280))
(global $QOA4    i32 (i32.const 0xDD2A9700))
(global $RAA4    i32 (i32.const 0xDD2A9900))
(global $SQA4    i32 (i32.const 0xDD2AC600))
(global $GRAMA4  i32 (i32.const 0xDD2EBA80))

;; Scratch. $HPA4 and $HMA4 1,152 each: what four rows of the ladder give, four rows of nij4 and of nk4. $TILEA4 128:
;; sixteen partial sums. $LINEA4 704: the mixing's matrix, eight rows of nine, then its eight scales and its eight
;; weights. The last byte is before 0xDD2EC8C0.
(global $HPA4    i32 (i32.const 0xDD2EBC80))
(global $HMA4    i32 (i32.const 0xDD2EC100))
(global $TILEA4  i32 (i32.const 0xDD2EC580))
(global $LINEA4  i32 (i32.const 0xDD2EC600))
