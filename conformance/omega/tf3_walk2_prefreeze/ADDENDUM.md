# Addendum to the draft, for the same review: every count kept, the Higgs' too

The draft keeps the heavy state's count and holds the Higgs at equilibrium ("left out and named: the Higgs fields' own excess"). The author has since checked that omission
off the staked point. It is of the same size as the count the draft restores, and it goes the other way. So the draft changes as follows before it is frozen. Please review
this as part of the stake.

## The equations

Units: one doublet's equilibrium density (a lepton direction's and the Higgs doublet's are the same). `f`, `fb` the Higgs' and the anti-Higgs' excess over it.
`S = n + nb`, `D = n - nb`, `F = f + fb`, `H = f - fb`. Rates `D_j, W_j, G, P, B, E, g` as in section 2.

    nu_j'  = - D_j nu_j + W_j (S_jj + F) - dN_j^eq/dz
    S_ij'  = [i=j] ( D_j nu_j - W_j F ) - (W_i + W_j) S_ij / 2
             - ((G_ii+G_jj)/2 - G_ij) S_ij  - ((P_ii+P_jj)/2 + P_ij) S_ij  - ((B_ii+B_jj)/2 + B_ij) S_ij  - ((E_ii+E_jj)/2 - E_ij) S_ij
             + [i=j] 2 (P_jj + B_jj) F - g S_ij
    F'     = sum_j ( D_j nu_j - W_j (S_jj + F) ) + sum_j 2 (P_jj + B_jj) (S_jj - F)  - (what relaxes it)
    D_ij'  = - (W_i+W_j) D_ij / 2 - ((G_ii+G_jj)/2 + G_ij) D_ij - ((P_ii+P_jj)/2 + P_ij) D_ij - ((B_ii+B_jj)/2 - B_ij) D_ij - ((E_ii+E_jj)/2 - E_ij) D_ij
             - [i=j] ( W_j + 2 G_jj + 2 P_jj ) H

Every reaction that changes the leptons' net by one changes the Higgs' net by one with the same sign, and the read leaves the trace alone. So, with nothing else touching the Higgs,
`H = Tr D` at all times.

## The two sets, redefined as two limits

- **Set R**, the walk's own reactions alone: the decays and the two `Delta L = 2` pair reactions (`G`, `P`), every count kept: the heavy states', the leptons', the Higgs'. `H = Tr D`, `F` free.
  No rate enters besides the record's `K`.
- **Set P**, the rest of the bath as well: `B`, `E`, the gauge pairs at `g` (and `g/2`, `2g`), and the top quark's coupling fast against the clock: the Higgs' net is then shared evenly
  with the quarks, `H = Tr D / 2`, and its common excess is held at `0`.
- The draft's own set (the heavy state's count alone kept) and the record's (neither) are printed beside.

## What was seen off the staked point (light masses 1 : 3 : 12, kappa = 0.03, 0.1, 0.3, 1, 3; gauge rate 0.1)

| structure, tau weights, K | set R | set P |
|---|---|---|
| ONE (.5,.3,.2), 1.59 | 6.544e-4 1.586e-3 2.463e-3 1.877e-3 7.493e-4 | 7.489e-4 1.909e-3 3.219e-3 2.882e-3 1.362e-3 |
| ONE (1/3,1/3,1/3), 1.59 | 5.836e-4 1.422e-3 2.237e-3 1.768e-3 7.456e-4 | 6.672e-4 1.707e-3 2.903e-3 2.660e-3 1.298e-3 |
| ONE (.21,.27,.52), 1.59 | 4.387e-4 1.080e-3 1.743e-3 1.475e-3 6.836e-4 | 5.005e-4 1.290e-3 2.232e-3 2.138e-3 1.107e-3 |
| ONE (.5,.3,.2), 6 | 9.027e-4 1.806e-3 1.999e-3 7.000e-4 1.084e-4 | 1.054e-3 2.354e-3 3.086e-3 1.496e-3 2.964e-4 |
| ONE (1/3,1/3,1/3), 6 | 8.231e-4 1.716e-3 2.102e-3 1.041e-3 2.874e-4 | 9.563e-4 2.202e-3 3.110e-3 1.915e-3 5.880e-4 |
| ONE (.21,.27,.52), 6 | 6.462e-4 1.452e-3 2.106e-3 1.593e-3 6.904e-4 | 7.430e-4 1.813e-3 2.915e-3 2.505e-3 1.167e-3 |
| LOCAL, largest size of any row | 7.2e-5 (K 1.59), 1.6e-5 (K 6), sign opposite | 1.4e-4, 2.3e-5, sign opposite |
| THREE, largest size of any row | 8.2e-5 (K 1.59), 1.7e-5 (K 6), sign opposite | 1.1e-4, 2.1e-5, sign opposite |

With the Higgs held, as in the draft: ONE (.5,.3,.2) at K 1.59 1.071e-3 2.787e-3 4.932e-3 4.935e-3 2.635e-3.

## What this changes in the reads

On ONE the largest excess now stands near the need (2.003e-3), and it falls again at a strong read, so a row can have two roots. The joint read of section 3 is therefore better
put directly: **at the tau's rate that JOIN-RATE-2 reads at the top quark's own coupling (0.567349), with its three multipliers, how much matter does the walk make, over the need?**
Planned branches on a line (a structure and a tau row), over its four programs (R, P at g/2, g, 2g) and the rate's three multipliers, `Y` the excess over the need:
J-MET if the interval from the least `Y (1 - e)` to the largest `Y (1 + e)` holds 1; J-MORE if the least is above 1; J-LESS if the largest is below 1. Read 1 stays (the largest size against the
need, and every root), with the rows of a line being its four programs.

Please attack: the equations above (signs, factors, the transposition convention), whether `H = Tr D` is right, whether "the top fast" is a fair limit at z of order 1 with the top's coupling 0.567,
whether the two sets do bracket the walk, whether J-MET as worded can be met too easily, and what else of the same order is still left out.
