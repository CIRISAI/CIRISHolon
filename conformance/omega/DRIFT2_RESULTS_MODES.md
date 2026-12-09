# DRIFT-2 mode arm: the read on a green gate set

**Gates.** Set `modes` is green: all 14 gates pass at lattice 32 and at lattice 16. G-GP was red on the first records because the instrument computed A5's rect and fej closed forms as quotients that lose digits near `k = ±pi`. Commit f7e29fee evaluates A5's own Dirichlet and Fejer kernels at the reduced argument `x = k ∓ PI`. The stake did not change. G-GP now reads `1.421e-14` against `1e-13`. Records: `drift2/modes_gates32_gp_reduced.txt`, `drift2/modes_gates16_gp_reduced.txt`. The first records stay as they were.

**Plants.** Plants 1 to 4, 15, 17 to 19, 40 and 41 are all convicted by their named checks (`drift2/modes_plants_gp_reduced.txt`).

**Read.** Commands: `drift2 table` (lattice 32), `drift2 table --lattice 16`, `drift2 sup` (lattice 32, section 6), with HELD_THREADS=8 on the fixed build. Raw output: `drift2/modes_reads_gp_reduced.txt`. Each branch is the first in the stake's section 9 that applies, with no tolerance the stake does not state.

| line | branch | deciding numbers | stake's expectation | verdict |
|---|---|---|---|---|
| X | X-NONE | max \|Delta\| on the edge plane at lambda ±0.0125, ±0.025, ±0.05: 0.09293, 0.1855, 0.3683 (lattice 32); 0.08829, 0.1762, 0.3499 (lattice 16), all above 1e-3 | X-NONE (A3) | as derived |
| P9 | number | lattice 32: 0.092932 in [0.088, 0.096]; lattice 16: 0.088289 in [0.083, 0.092] | the windows | HIT at both lattices |
| Q | Q-WHOLE | G-DBL green (symbol 6.7e-16, line 5.7e-15, fronts 126 and 189 exact); max \|Delta(0.5)\| = 2.0 | Q-WHOLE (Part A) | as derived |
| CUT | CUT-SAME | 128 cuts: max \|U_cut - U_P\| 1.776e-15, max \|v\| 1.000000000000; offsets \|d omega\| at most 8.9e-16 | CUT-SAME (A7) | as derived |
| SUP | **B0** | the stake gives no rounding allowance. Above the bound as written: WH-A 1.166666666684 against 7/6, by 1.7e-11; WH-B 1.666666666679 against 5/3, by 1.2e-11; D_2 2.000000000005 against 2, by 5e-12; G_2, G_4 and G_8 flat at lambda 0.025: 1.025000000001 against 1.025, by about 1e-12. The flat clause (within 1e-3 of 1 + lambda) holds everywhere. | SUP-AT-BOUND (A2, A4) | against the theorem's branch by rounding-size excesses; how to treat the rounding is Q25, the lead's ruling |

Note on SUP: the instrument's G check allows a relative `1e-12` that the stake does not state. Its WH-A, WH-B and D_2 check allows none. The table above reads both without any allowance. The undriven walk, N and D_3 are printed but are not in the SUP line.

**Not read, and why.**
- **N.** G-P1 is in the mode set and green. But section 6 puts line N in the line arm, and B8's exact product is G-UNI's (line set). The line set is red on G-CONE. The B8 values are printed in the raw file as data, not as a read.
- **L (P6).** Section 6 puts L in the wall arm, which "needs the line gates green". The line set is red on G-CONE. P6's value is printed in the raw file, not read.
- **WH.** It needs line hard fronts and the zero weight beyond `N R_a` (G-WH, G-CONE: line set, red).
- **Z-G.** It is named in section 6 but has no branch definition anywhere in the stake. No branch can fire.
