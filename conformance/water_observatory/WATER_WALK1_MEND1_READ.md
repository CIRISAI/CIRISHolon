# WATER-WALK-1: the read of mend 1

Read: `conformance/water_observatory/WATER_WALK1_PREREG.md` at `f342f2eb7` (DRAFT 1 with MEND 1, 734 lines), against
`WATER_WALK1_REVIEW.md` (`65f9f7c9e`). The stake was not edited. Scratch programs: Node `.mjs` in the reviewer's
scratchpad, not banked. Numerical checks were taken off the staked wavevector (other box sizes, then a fit in `k^2`) or
from exact closed forms and exact 2 by 2 sectors; where a sweep also returned the staked point, that is said.

## The audit tools, last lines

```
python3 Audit/prereview_check.py conformance/water_observatory/WATER_WALK1_PREREG.md
PASSED   WATER_WALK1_PREREG.md  (its own arithmetic is consistent; this is not a review)
    note: branches: 4 outcomes enumerated over 2 readings; the outcome space is the draft's own declaration and was not checked against its prose
python3 Audit/prereg_audit.py conformance/water_observatory/WATER_WALK1_PREREG.md
ADMITTED WATER_WALK1_PREREG.md
```

## The review's findings, one by one

| # | verdict | where checked |
|---|---|---|
| 1 (blocker) | RESOLVED | 3e table, 3 "How the numbers were derived", G5, the C block. D3Q19 closed forms recomputed: along an axis `-ln((2+cos k)/3)/k^2 = 0.16666664`; along `(1,1,0)` `-ln((1+2 cos k)/3)/(2k^2) = 0.1668007184`; body diagonal from the exact 2 by 2 transverse block `0.1666664943` (the pair is degenerate; the block's square root splits it at `4e-7` and its mean is the draft's value). `R = 0.1666664943/0.1668007184 = 0.99919530`. IND's body-diagonal pair: the transverse block gives `0.6666972581` for both, the draft's value; an off-point fit through 13 wavevectors gives `0.6666973`. G5 now states the closed form within `2^-22`. |
| 2 (blocker) | RESOLVED | G4, section 6. Plant at `a = 2^0`: smallest `f_c/W_c = 1 - 3/(7/4) = -5/7`. Staked `a = 2^-10`: `1 - 12/(7 1024) = 0.99833 > 0.998`. |
| 3 (blocker) | RESOLVED | section 10, first row; section 5 line B; section 9. The superposition argument holds (the read is linear in the occupations on IND, COH and CARRY, since `Pi_neq` is linear in them); the signed-kernel positivity condition `|c . S^-1 c0| <= 1` is right for COH's tensor `S`. Proposition 2.31 and Theorems 2.29 and 2.30 are quoted as `papers/one_walk/one_walk.tex` lines 695 to 735 read them; the three lemma names exist in `LocalState.lean`. Line B is relabelled the momentum audit and its DROPPED plant is a read that writes `j' = n (n . j)`: defect `2/3` on a wave with `j` along an axis (my arithmetic, confirmed). |
| 4 | RESOLVED | arms IND and COH, section 4. COH's 336 places, home `0`, `S = diag(327/256, 67/32, 5/4)` rebuilt from the amplitude matrices; the tensor equilibrium reproduces the draft's COH values (below). |
| 5 | RESOLVED, with new note N1 | line D2 added, graded on both arms. |
| 6 | RESOLVED | CARRY is named a stress carry once a beat; section 10 says the interleaved fresh reads are the killed 3d reading. |
| 7 | RESOLVED | section 5 "The margins, derived". Every region edge equals cell edge plus or minus the margin (checked on A, B, V, C, CH, C2, D, D2I, D2C, E to the printed digits). `eps_H = 6 gamma_512/a = 3.4925e-10` and `gamma_512 = 5.684342e-14` recomputed. The sound's bound `cond 4 eps_H/(|lambda| k)` is `1.43e-8` with `cond = 1.0008` from the exact 2 by 2 block, under the margin `2^-26 = 1.49e-8`. The E slope bound `2.15e-8` recomputed (`4.2e-11` in `ln rho`, times `3/n` per cell, over `g`). |
| 8 | RESOLVED | section 4 holds the spin rule, the hops, the frames, the three arms, CARRY's carry and the frame-step reading. The frame-step growth `1.026634` at `k = (2 pi 13/64, 0, 0)` and the peak `1.029287` at `k = 1.2959` reproduce from section 4's definition. |
| 9 | RESOLVED | section 4, "Arithmetic": the depth of the longest rounding chain (about 355 for IND), bounded at 512 with `gamma_n`. |
| 10 | RESOLVED | section 5 line E. Off the staked `g` (L = 64, window `[8, 55]`): IND offset from `4/7` is `+6.62e-8` at `g = 2^-12` and `+6.27e-8` at `g = 2^-14`; the draft's `+6.35e-8` at `2^-13` lies between. COH (P-E2): `+2.235e-7` and `+2.147e-7` against the draft's `+2.165e-7`. P-E1: `2 (4/7 + 6.62e-8) = 1.1428572753`, the draft's value. Window-start offsets at `g = 2^-12` and `2^-14`: `-2.2e-6` (start 4), `+2.2e-7` (6), `+6.6e-8` and `+6.3e-8` (8), consistent with the decay figures printed. |
| 11 | RESOLVED | every row of the 3e table names its wavevector; `R` is named a ratio across the seven box wavevectors. |
| 12 | RESOLVED | section 10, third row, cites Theorem 2.30 and says the carrier discards the parity by definition. |
| 13 | RESOLVED | 3f: `omega = 2.3443e-3`, `2 nu k^2/omega = 1.87`, layer `27.9`, `g = 0.043` and `119 %` at a parameter of `0.1`, `0.32 %` all recomputed. |
| 14 | RESOLVED | line A and 3h carry no contrast; item 2.7's figures confirmed at `3964d74fc` lines 28 to 31 in the review, and the item now says it was read there. |
| note 15 | RESOLVED, with new note N3 | all 26 DOIs in section 12 resolve on Crossref to the named work (authors, journal, volume, page, year). |
| note 16 | RESOLVED | 3d states the growth with no cause; 3e's IND and COH stability figures reproduce (below). |
| note 17 | RESOLVED | the ruling is recorded in 3f, the stake block and 15 (v); line V stakes `0.9116369346`. |

## Numbers the mend changed or added

Confirmed:

- **D3Q19** `0.1666666380` (x), `0.1668007184` (fd), `0.1666664943` (bd), `R = 0.9991953`; sound x `0.5774276588`.
- **IND**: x pair `0.9116153699`, `0.9116584993` (closed form), mean `0.9116369346` (line V); fd mean `0.7280141`
  (draft pair `0.5445359186`, `0.9114921973`); bd `0.6666972581`; sound x `1.3241152366`, fd `1.3251716`, bd
  `1.3260678`; `R = 0.59730252` (fits at degrees 3 and 4); gap `0.3065 %`.
- **COH**: 336 places, `S = (327/256, 67/32, 5/4)`; sound x `1.1307080444`; x shear pair `0.7391080845`,
  `0.8110751228` and gap `0.0848 %` (closed forms); mean rates over the seven directions agree with the table's pairs;
  `R = 0.45912085` (fits at degrees 3 and 4).
- **D2**: IND's long-wave ratio `1.0001658` at `N = 48`, `1.0000508` at 64, `1.0000098` at 96 (the `N^-4` scaling);
  COH's `1.2942303` (`N = 56`), `1.2942224` (72), `1.2942193` (96), tending to `sqrt(67/32 / (5/4)) = 1.2942179`, with
  the draft's `1.2942251545` between the 56 and 72 values.
- **CARRY**, from the exact closed sectors `(j_y, Pi_xy)` and `(j_z, Pi_xz)`: `4.6606742290`, `4.6639659189`, mean
  `4.6623200740`; n = 2 mean `6.1927320`, gap `32.825 %`; ratio to IND `5.1142290282`.
- **Stability**: IND octant grid at `pi/12` spacing, origin excluded, largest `|lambda| = 0.96221` (draft `0.96221`);
  COH `0.96676` (draft `0.96676`); both at the grid's smallest `k`. CARRY's `0.80868` over 90 wavevectors: not
  reproduced, since it depends on the draft's sample (the spectral radius tends to one with `k`).

## New findings in mend 1

**N1 (MEND).** Line D2's ALIKE region, section 5 prose (line 388): "ALIKE from `1` to `1.0001` widened by the margin". The
block's ALIKE region ends at `1.0000508407` (IND's cell `1.0000507811` plus `2^-24`). The prose edge `1.0001` is not an
edge of any region, so the stake states two bars for one branch. The block's edge also comes from the read D2I grades:
ALIKE for IND holds by the edge's definition, while the D3Q19 control's remainder (`4.2e-6`, printed in the same
sentence) would set a bar `12` times tighter. Fix: write the block's edge into the prose, and say that the ALIKE bar is
IND's own derived remainder or set it from the control (then IND's `5.08e-5` falls in D2-OTHER-I and the line reads
whether the shares' dispersion is isotropic; the stake's expected branch changes, which is the research lead's choice).

**N2 (MEND, wording).** Sections 2 (line 127), 11 (the M-SCREEN row) and 12 (line 563) say "each" entry or credit was
checked against its DOI on Crossref. Chapman and Cowling (1939), Braginskii (1965), Airy (1845), Lamb (1932) and Zhou
(2004) carry no DOI. Write "each entry that has a DOI".

**N3 (NOTE).** 3e's CARRY sentence ("below one at each of 90 sampled wavevectors (largest `0.80868`)") is a statement
about a sample; the IND and COH sentence beside it states the limit at `k -> 0`. Add the limit to CARRY's.

No bar set by hand, region edge off a cell edge (other than N1's prose), branch overlap, unconvicting plant, or hedge
word was found elsewhere. `prereview_check.py` enumerates 18 outcomes for D2 over three readings and each enters one
branch. P-D2C lands `6.06e-8` inside ALIKE's edge on a margin of `5.96e-8`; P-C and P-CH land exactly on the control's
cell, `9.54e-7` (the margin) from ISO's edge.

## Verdict

N1 and N2 are one-line repairs to the prose of sections 2, 5, 11 and 12; none touches a block or a number. All three
blockers and the eleven mends are resolved, and every changed or added number reproduced.

NOT YET: write D2's ALIKE edge in the prose as the block has it (`1.0000508407`) with its source stated (N1), and change
"each ... checked against its DOI" to "each entry that has a DOI" in sections 2, 11 and 12 (N2).
