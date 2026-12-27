;; =====================================================================================================
;; 01_amps.wat -- tier S4c, where the amplitudes stand in memory.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The page map of the second half of kernel_s4c.wasm (briefs/DEEP.md, B1): one global a region of 97c_amps4.wat.
;;   The first half's map is 00_memory.wat. That map ends at 0x40000000 and this one starts there, so no region is in
;;   both.
;;
;; WHAT DIFFERS FROM S4B'S MAP (src_s4b/01_amps.wat).
;;   A part of three waters stands in the functions of all three, so one, two or three waters' electrons have 118, 113
;;   or 108 empty orbitals. S4b has room for the last alone. The regions that grow with the empty orbitals are longer:
;;   $SIDEA4, $VPA4, $VMA4, the three cubes and the squares of v. Every region from $PLUSA4 on stands further up.
;;
;; WHY IT EXISTS. 97c_amps4.wat finds its memory by these names and by no number.
;; LADDER AND STRAIGHT LINE. as 97c_amps4.wat. LEAN. none.
;; SPEC.    engine/kernel/briefs/DEEP.md, B1; engine/kernel/briefs/WIDE.md, B6 and B7, for the layouts.
;; REFEREE. engine/crates/holon-kernel-ref/src/amps4.rs, `Work`, whose head gives each array's layout.
;;
;; MEMORY IT OWNS.
;;   0x40000000 to 0x5FD8CA00, 534,301,184 bytes at the limits. 24,537 pages of memory hold the whole: 1,608,056,832
;;   bytes, 13,824 past the last region.
;;   Each region starts on a multiple of 64 and has the greatest of its lengths at three cases, m = 123 orbitals each:
;;   o = 15 filled and v = 108 empty, 10 and 113, 5 and 118. A smaller solve takes the front of each. The lengths
;;   below are in bytes.
;;   The letters: ov = o v, oo = o o, vv = v v, nij = o (o + 1) / 2, nk = o (o - 1) / 2, nv = v (v + 1) / 2, nx = ov +
;;   nij vv; a size with a 4 after it is rounded up to a multiple of 4.
;;
;; CALLS. none. CALLED BY. 97c_amps4.wat; 97b_wide4.wat reads the five readings of $HA4. EXPORTS. none.
;; CERTIFIED. engine/kernel/S4W_RESULTS.md.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. No region reaches the next one.
;;
;; CONSTANTS. the limits, below.
;; =====================================================================================================

;; the limits of a solve: 15 filled orbitals that are not frozen, 118 empty
(global $FILLA4  i32 (i32.const 15))
(global $VOIDA4  i32 (i32.const 118))

;; $HA4 256 bytes: the header.
;;   What the last solve answers: second order's energy f64 @0, CCSD's whole correlation @8, what the triples add @16,
;;   hartree; the cycles i32 @24, the code @28.
;;   The solve in hand: its reach i32 @32, o @36, v @40, m @44, ov @48, oo @52, vv @56, nij @60, nk @64, nv @68, nx
;;   @72; its levels @76 and its square G @80, addresses; the bytes of o numbers @84, of v @88, of ov @92, of vv @96,
;;   of nx @100, of a row of G @104; the slot of $MIXA4 that the cycle in hand fills @108, an address; the sets of
;;   the triples @112; v4 @116 and vv4 @120, in numbers.
(global $HA4     i32 (i32.const 0x40000000))

;; Twelve squares of ov by ov, 20,995,200 each. A row is an orbital i and an empty a, a place another such pair.
;; $K1A4 (ia|jb); $KXA4 (ib|ja); $KLA4 2(ia|jb) - (ib|ja); $KMA4 (ki|ac) at row ia, place kc.
;; $TA4 the doubles t_ij^ab; $TXA4 t_ij^ba; $UA4 2 t_ij^ab - t_ij^ba.
;; $XRA4 X; $YRA4 half of Y, then Z; $SA4 this step's part of S; $ARA4 a ring's left side, then t_kl^ab + t_k^a t_l^b
;; at row kl, place ab; $EA4 t_i^d (ad|kc) at row kc, place ia.
(global $K1A4    i32 (i32.const 0x40000100))
(global $KXA4    i32 (i32.const 0x41405D80))
(global $KLA4    i32 (i32.const 0x4280BA00))
(global $KMA4    i32 (i32.const 0x43C11680))
(global $TA4     i32 (i32.const 0x45017300))
(global $TXA4    i32 (i32.const 0x4641CF80))
(global $UA4     i32 (i32.const 0x47822C00))
(global $XRA4    i32 (i32.const 0x48C28880))
(global $YRA4    i32 (i32.const 0x4A02E500))
(global $SA4     i32 (i32.const 0x4B434180))
(global $ARA4    i32 (i32.const 0x4C839E00))
(global $EA4     i32 (i32.const 0x4DC3FA80))

;; $KNA4 2,916,000: (ki|lc), oo rows of ov. $KOA4 405,000: (ki|lj), oo rows of oo.
;; $XA4 11,210,400: the amplitudes, stage 1: ov singles, then vv doubles a pair i >= j.
;; $MIXA4 196,071,840: eight results of nx numbers and their eight steps; under the triples fx, o m vv4 numbers, and
;; tp, oo v4 m.
(global $KNA4    i32 (i32.const 0x4F045700))
(global $KOA4    i32 (i32.const 0x4F30D5C0))
(global $XA4     i32 (i32.const 0x4F370400))
(global $MIXA4   i32 (i32.const 0x4FE212C0))

;; $HKA4 2,916,000: a row kij of v: (ki|jb) with i and j turned by the singles, and the ladder's rows with one place
;; filled. $W4A4 216,000: nij rows of oo, the bracket of t_kl^ab.
;; $SIDEA4 13,812,608: (kd|ac) of one k, a row of nv a d; in the ladder (pc|qd) of one p, [q/4][c][d][q & 3].
;; $PLUSA4 5,650,560 and $MINUSA4 5,085,504: the ladder's right sides, [ij/4][cd][ij & 3].
;; $VPA4 and $VMA4 224,672 each: four rows of its left sides, [cd][q & 3].
;; $TMPA4 2,916,000: small products.
(global $HKA4    i32 (i32.const 0x5B91E480))
(global $W4A4    i32 (i32.const 0x5BBE6340))
(global $SIDEA4  i32 (i32.const 0x5BC1AF00))
(global $PLUSA4  i32 (i32.const 0x5C947280))
(global $MINUSA4 i32 (i32.const 0x5CEAAB00))
(global $VPA4    i32 (i32.const 0x5D384440))
(global $VMA4    i32 (i32.const 0x5D3BB200))
(global $TMPA4   i32 (i32.const 0x5D3F1FC0))

;; $PAKA4 262,144 and $PBKA4 524,288: the packed sides of a product, 256 rows and 512 columns of 128 terms. The kernel
;; packs 32 rows at once and takes the front of $PAKA4.
(global $PAKA4   i32 (i32.const 0x5D6B9E80))
(global $PBKA4   i32 (i32.const 0x5D6F9E80))

;; $WPA4, $WOA4, $WQA4 13,144,256 each: cubes of v a side, a set of the triples. $SETSA4 5,320: the energy of each
;; set, stage 3, 455 = 15 x 14 x 13 / 6 of three orbitals and 210 = 15 x 14 with two alike.
(global $WPA4    i32 (i32.const 0x5D779E80))
(global $WOA4    i32 (i32.const 0x5E402F40))
(global $WQA4    i32 (i32.const 0x5F08C000))
(global $SETSA4  i32 (i32.const 0x5FD150C0))

;; The small arrays. $JOVA4 12,960, [k][c]; $JOOA4 1,800, [k][i]; $JVVA4 111,392, [a][c]; $KVA4 and $PVA4 111,392
;; each, [b][c]; $QOA4 1,800, [k][j]; $RAA4 12,960, the singles, [a][i]; $SQA4 111,392, one square of v by v; $GRAMA4
;; 512, the products of the eight steps.
(global $JOVA4   i32 (i32.const 0x5FD165C0))
(global $JOOA4   i32 (i32.const 0x5FD19880))
(global $JVVA4   i32 (i32.const 0x5FD19FC0))
(global $KVA4    i32 (i32.const 0x5FD35300))
(global $PVA4    i32 (i32.const 0x5FD50640))
(global $QOA4    i32 (i32.const 0x5FD6B980))
(global $RAA4    i32 (i32.const 0x5FD6C0C0))
(global $SQA4    i32 (i32.const 0x5FD6F380))
(global $GRAMA4  i32 (i32.const 0x5FD8A6C0))

;; Scratch. $HPA4 and $HMA4 3,840 each: what four rows of the ladder give, four rows of nij4 and of nk4. $TILEA4 128:
;; sixteen partial sums. $LINEA4 704: the mixing's matrix, eight rows of nine, then its eight scales and its eight
;; weights. The last byte is before 0x5FD8CA00.
(global $HPA4    i32 (i32.const 0x5FD8A8C0))
(global $HMA4    i32 (i32.const 0x5FD8B7C0))
(global $TILEA4  i32 (i32.const 0x5FD8C6C0))
(global $LINEA4  i32 (i32.const 0x5FD8C740))
