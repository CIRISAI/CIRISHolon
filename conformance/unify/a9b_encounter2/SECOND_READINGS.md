# A9b-2 ENCOUNTER-2: the blind author's readings of the sheet, checked against the sheet and the stake

Stake `conformance/unify/A9B_ENCOUNTER2_STAKE.md`, frozen at `5d22fcac`, unchanged since. Written 2027-01-01 by the
session that wrote the stake and the primary instrument.

The blind author's `second/README.md` lists twenty numbered choices. The sheet it worked from is byte-identical to the
committed `SECOND_SPEC.md` (sha256 `232ac22c3440830fe148fbe1db0523581f2078151dfa956ce09c392bd75b1828` both), and the
input list it wrote is byte-identical to the primary's (`run1/inputs.txt`). Each choice is set beside what the sheet
and the stake's sections 2, 5 and 6 mean. A choice that differed from the stake's meaning would be a gap in the sheet.

| # | the author's choice | the sheet and the stake | verdict |
|---|---|---|---|
| 1 | axes 0, 1, 2 are `x0, x1, x2`, with `sigma_x, sigma_y, sigma_z` in that order | the stake's hops are on the axes of `OrderBlind.subs`, with spin "+1 along a"; the primary pairs them the same way | agrees |
| 2 | "moves `+w` cells" takes the part at `x` to `x + w e_a` | section 2: the part `+1` "moves `+w` cells along `a`" | agrees |
| 3 | the reader bits are 0 once, before hop 1, and never reset | the block's `reader`: one bit, "kept across the beat", started at false | agrees |
| 4 | within a step the hops go walker 1, 2, 3, the reads too; in SET, SETM and REVS `F_12`, `F_13`, `F_23`, then `G` | these maps commute or act on different amplitudes; the stake takes no order from them | agrees |
| 5 | FREE applies its three factors with `cos 0` and `sin 0` | the block's `maps`: "PAIR with kappa = 0 in its three factors, applied as the same maps" | agrees |
| 6 | REVP and REVS take `A` with every entry negated in the reads, twice in each `F_ij` and three times in `G` | the block's `maps`: "-A in place of A in every read and every meeting" | agrees |
| 7 | `F_ij` is one 4 x 4 table, `cos - i sin A (x) A` | N2: each factor "its own sparse map of at most four nonzero entries a row" | agrees |
| 8 | `pi/60` is binary64 pi divided by 60; the roots are `sqrt(3.0)`, `1/sqrt(27.0)`, `1/sqrt(2.0)` | inside section 6's rows for one entry (`8 u`) and for a start (`32 u`) | agrees |
| 9 | each walker's phase comes from its own integer mod 3, then `(psi_1 psi_2) psi_3` | N4, and section 6's start row: three factors, two complex products | agrees |
| 10 | pairwise sums split at `floor(n/2)` down to blocks of at most four; one complex product is one term | N1: "every sum of more than four terms a pairwise sum (recursive halving)" | agrees |
| 11 | terms in the order of the amplitude's index, walker 1 slowest; `HS2` row by row | left free by the sheet; inside N1's bound in any order | moves the last digits only |
| 12 | fused multiply-add is off | "complex binary64, round to nearest": each product and each sum rounded by itself | agrees |
| 13 | `rho_RiRj` and `rho_Ri` are formed from the amplitudes, not traced from `rho_R` | N3: "every reduced matrix formed from the amplitudes" | agrees |
| 14 | `M_XX` and `rho_k^X` are the same sum, so the matrix is formed once | the same sum term by term, by the sheet's own definitions | agrees |
| 15 | Hermitian matrices are formed in full | left free; no value depends on it beyond rounding | moves the last digits only |
| 16 | nothing is renormalised or clipped | the sheet writes `W_i = 1 - HS2(rho_i)` and `D` with the norms as computed | agrees |
| 17 | `D` and `P` add the two positive terms, then subtract | the sheet's order, left to right | agrees |
| 18 | in the `T` rows the norm of `tau Phi` is summed again on the exchanged copy | the sheet: "the value `D` between `Phi_X` and `tau Phi_X`" | agrees |
| 19 | the input list: `k` digits 0 to 9, blank lines and carriage returns passed over, the whole list checked first | the run's list holds the digits 0, 1, 2 only, and no such line | no value depends on it |
| 20 | rows in the order of the list, then the sheet's formats | "its rows stand in any order" | no value depends on it |

No choice differs from what the stake means, so the sheet had no gap and no amendment is owed. Choices 1, 2 and 3 change
the numbers when taken otherwise; the author says so, and G5 reads that both programs took them alike: 940 of 940 rows
within `3.109e-15` of each other, against the bar `5.329e-11` (`logs/compare.txt`).

**What the agreement is worth.** 252 of the 940 rows are zero at both primes. They are exactly the rows that the five
controls hold at zero, and on those agreement is weak evidence (the stake's section 11, M-LEGS-SHARE-A-FOOT). The other
688 are nonzero, and all 580 rows that the six rules read are among them. The two programs share the sheet's two
identities. They share no code and no space: the second works on all 1,259,712 amplitudes, the primary on the 46,656 of
one total momentum.

**What the copy in `second/` leaves out.** The two built binaries; the author's two Python checks, `crosscheck.py` and
`check_rows.py`, whose outputs are `crosscheck.out` and `checks.out`; and from `OPENED.log` one entry and three words
about the harness's own text, which hold nothing of this project. The entry's place is marked in the file. Every other
file is as delivered.

Taken as generated, not re-checked: the author's statement of what it opened (`OPENED.log`), its self-test (116 checks)
and its second construction, which agrees with its rows to `5.1e-15`.
