# RCHARGES1_RESULTS: one R symmetry closes the proton, and four dimensions cannot hold it

Run: `examples/rcharges1.rs`, exact integers, exhaustive over `N = 3..48`. Output: `RCHARGES1_RUN.txt`. Stake: `RCHARGES1_STAKE.md`, committed before the tests and the module. Tests: `tests/rcharges.rs`, 9 of 9 pass (five plants, four stakes).

## The finding

Exactly one discrete R symmetry forbids the proton's decay through the colour triplet and the Higgsino mass while allowing the Yukawa coupling and the neutrino operator: `Z_4^R`, with the 16 at charge 1 (or 3, the same up to matter parity) and the 10 at charge 0. Over `N = 3..48` the solution set is `{(4, 1, 0), (4, 3, 0)}` and nothing else. At both, `16 16 16 16` and `10 10` carry charge 0 against the superpotential's 2, and the three matter-parity-breaking terms are forbidden too.

A four-dimensional SO(10) cannot keep it. The two-ten texture that splits the triplets from the doublets exists in 1726 charge assignments over `N = 3..48`. In every one the 45's vacuum value breaks the symmetry to a subgroup that allows both the proton operator and the Higgsino mass: 0 of 1726 forbid either. A search that tests the full group instead of the surviving one would have reported 1704 false rescues.

So the symmetry that closes the model is known and unique, and the splitting has to be done by a boundary and not by a vacuum value. On the frame that boundary is the horizon: this is what `TRIPLET-C1` now has to build (`engine/SCAFFOLD.md` §10).

## Verdicts

| stake | verdict | reading |
|---|---|---|
| R1 (arm A is unique) | HIT | solutions `(4, 1, 0)` and `(4, 3, 0)` only |
| R2 (what the solution forbids) | HIT | at both: `16 16 16 16` charge 0, `10 10` charge 0, `16 10` charge 1 or 3, `16 16 16` charge 3 or 1, `16 10 10` charge 1 or 3; all forbidden |
| R3 (four dimensions cannot hold it) | HIT | 1726 textures; 0 whose surviving symmetry forbids `16 16 16 16` |
| R4 (nor the Higgsino mass) | HIT | 0 of 1726 whose surviving symmetry forbids `10 10` |

## Convergent findings

- **The unique `Z_4^R`.** R1 and R2 arrive, by exhaustive count under the two anomaly conditions imposed here, at the result of Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange, "A unique `Z_4^R` symmetry for the MSSM" (arXiv:1009.0905; Phys. Lett. B 694 (2011) 491): the one discrete R symmetry that commutes with SO(10), with Green-Schwarz anomaly cancellation.
- **No R symmetry in a four-dimensional unified theory.** R3 and R4 arrive, for the two-ten SO(10) texture, at the theorem of Fallbacher, Ratz and Vaudrevange, "No-go theorems for R symmetries in four-dimensional GUTs" (arXiv:1109.4797; Phys. Lett. B 705 (2011)): a four-dimensional unified theory on a simple group cannot give the supersymmetric standard model with an unbroken R symmetry; theories with extra dimensions escape it. A Lean 4 formalisation of that theorem appeared in 2026 (Chen, Liu, Ratz, Stewart, arXiv:2611.20386).

## Plants

P-naive (the term-list search agrees set for set), P-anomaly (without the gaugino the set is empty), P-count (`(A_3, A_2) = (3, 1)` at `(4, 1, 0)` and at `(6, 1, 0)`, where the condition fails), P-texture, P-residual (at `(9, 2, 7, 1, 3)` the full group forbids the operator and the surviving `Z_3^R` allows it): all pass as tests.

## What it opens

- **TRIPLET-C1**, with a definite target: a boundary condition at the horizon under which the 10's colour triplet has no record and the doublets do, with `Z_4^R` unbroken in the bulk.
- **The Higgsino mass.** Under `Z_4^R` it is forbidden and arises only where the symmetry breaks, at the scale of supersymmetry breaking. SPLIT1 takes `mu` as an input; its window is the next reading.
