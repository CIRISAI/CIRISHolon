# SPLIT1_RESULTS: heavy scalars close the proton only by giving up the bottom mass

Run: `examples/split1.rs`, 2 880 grid points, the Higgsino mass an input and the Higgs soft-mass ratio solved. Output: `SPLIT1_RUN.txt`. Stake: `SPLIT1_STAKE.md` with its amendment, both committed before the scan. Tests: `tests/split.rs`, 6 of 6 pass after the amendment (5 of 6 before it: P-decouple found the frozen solve had no root at heavy scalars).

## The finding

The model has a choice of two, and cannot have both.

**Keep the bottom mass from the partners' loop, and the proton decays too fast.** With all three survival conditions, 17 points survive and none clears: the longest `p -> K+ nu-bar` lifetime is `1.20e28` yr (scalars at 7.7 TeV, Higgsino 8 TeV, gluino 5.2 TeV), `4.9e5` under the bound of `5.9e33` yr.

**Lift the scalars, and the proton is safe but the bottom threshold is gone.** Without the bottom condition 257 points survive and 83 clear the bound. The lightest scalar scale that clears is 150 TeV (soft right-handed stop and stau at the partner scale); the longest lifetime on the grid is `1.8e38` yr at 1 700 TeV. At every clearing point the bottom threshold `Delta_b` is at most `0.0001`, against the `0.14` to `0.26` that third-family Yukawa unification asks for.

The two regions do not meet anywhere on the grid: the loop that feeds the bottom mass and the loop that feeds the decay are the same loop with the same scaling.

Read with `RCHARGES1`: the heavy-scalar route costs the engine its bottom-mass rung, and the symmetry route (`Z_4^R`, the operator forbidden outright) keeps it but needs the triplet removed by a boundary. `TRIPLET-C1` is the closing run.

## Verdicts

| stake | verdict | reading |
|---|---|---|
| H1 (heavy scalars do not close it while the bottom mass is kept) | HIT | 17 arm-1 survivors, 0 clear |
| H2 (how far arm 1 reaches: `[1e29, 5.9e33)` yr) | MISS | longest `1.199e28` yr; the estimate took the scalar scale to its ceiling, and the unification condition holds the survivors' scalars under 8 TeV |
| H3 (they do close it when the bottom condition is dropped) | HIT | 83 of 257 arm-2 survivors clear |
| H4 (where: `[60, 600]` TeV) | HIT | smallest clearing scalar scale `149.9` TeV |
| H5 (the bottom mass then needs another source: largest `Delta_b` below `0.10`) | HIT | largest `0.0001` |

## Reported, not staked

- A root exists at 1 015 of 2 880 points (35 %); 732 of the chosen roots sit at the edge of electroweak symmetry breaking (the amendment's case), 1 point has more than one root.
- The unification window on the Higgsino moves with the scalars: heavy scalars raise `T_SUSY`, so the clearing points sit at `mu` of 1 to 2 TeV, below SPECTRUM1's 2.6 to 19 TeV. The stake's estimate of that window held the bracket near 1 and was wrong for arm 2.
- The clearing points need the Higgs soft masses tuned to the scalars: `m_0^2/mu^2` runs from `4e3` to `4e6`.
- Tree-level Higgs mass 91.1 GeV everywhere (the engine carries no loop correction to it). Gluino 0.45 to 447 TeV and lightest partner 0.13 to 2.0 TeV at the clearing points.

## Convergent finding

H3 and H4 arrive at the result of Hisano, Kobayashi, Kuwahara and Nagata, "Decoupling can revive minimal supersymmetric SU(5)" (arXiv:1304.3651, 2013): scalar partners near 100 TeV and above carry the triplet-mediated decay past the experimental bound. The scaling of the decay amplitude as `M_1/2 / m_scalar^2` in SO(10) with Yukawa unification is Dermisek's (hep-ph/0401109), after Dermisek, Mafi and Raby (hep-ph/0007213). H1 and H5, that the same decoupling removes the bottom threshold at this unification point, are this engine's own stakes met.
