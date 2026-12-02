# TRIPLET_C1_RESULTS: one boundary removes the triplet, and the couplings fix where it sits

Run: `examples/triplet_c1.rs`, all 3 851 SPECTRUM-1 survivors, two-loop running with a tower of levels as thresholds. Output: `TRIPLET_C1_RUN.txt`. Stake: `TRIPLET_C1_STAKE.md`, committed before any engine run, with four amendments (two before any run, one after the first test run and before the scan, one after the scan that rewords a plant's test). Tests: `tests/boundary.rs`, 18 of 18, one per plant. Hand calculation: `TRIPLET_C1_HAND.md`.

## The finding

A boundary at the horizon takes the place of the colour triplet, and the measured couplings fix its two scales. The gauge and Higgs multiplets live on an interval; on the horizon wall the group is Pati-Salam, the triplet has no level at zero, and `Z_4^R` is unbroken. The tower of levels between the boundary scale `M_c` and the cutoff `M_s` then has to do what the triplet's threshold did in four dimensions, and it can: 3 649 of the 3 851 survivors have a solution, each with a short tower.

At the median survivor the boundary scale is `M_c = 7.83e15` GeV and the cutoff is `M_s = 9.99e15` GeV, with one level between them (`M_s/M_c = 1.2765`). The hand calculation at one loop gave `7.84e15`, `9.95e15` and `1.27`. Over the survivors the cutoff has median `1.21e16` GeV and lies inside the frame's own epoch (`1.25e16` to `1.85e16` GeV) for 981 of the 3 649.

The proton is stable at tree level in both channels with matter on the horizon wall. `p -> K+ nu-bar`: of the 54 superpotential terms `Z_4^R` allows, none violates baryon number, and the triplet's own propagator element is exactly zero at every truncation of the tower. `p -> e+ pi0`: none of the 24 heavy vectors that carry baryon number to leptons is nonzero on the horizon wall, at any level.

`ΔK = 3.06` (TRIPLET1 T8) is not owed. It was the lift a four-dimensional triplet needed; here there is nothing to lift.

## Verdicts

| stake | verdict | reading |
|---|---|---|
| C1 (a solution exists; fraction of survivors in `[0.70, 0.97]`) | HIT | roots at the median, shortest-lifetime and lowest-`T_SUSY` representatives, refusals at the other two; 3 649 of 3 851 (`0.9475`) |
| C2 (the tower is one level at the median, `ln x` in `[0.10, 0.45]`) | HIT | `ln x = 0.2441`, one level |
| C2b (a tower of 100 levels over-supplies: `alpha_s` in `[0.105, 0.113]`) | HIT | `alpha_s = 0.1087`, `10.2 sigma` below the measured `0.1179`; at 10 levels `0.1133` |
| C3 (`M_c` in `[5.5e15, 1.1e16]`, `M_s` below the epoch, at the median) | HIT | `7.830e15`, `9.994e15` GeV |
| C4 (matter on the unified wall: the fraction of survivors below Super-Kamiokande's `2.4e34` yr is in `[0.5, 0.9]` counting levels sharply and in `[0.1, 0.5]` with the zeta rule; horizon wall: no heavy vector) | HIT | `0.5533` and `0.3891`; 0 states on the horizon wall |
| C5 (the kaon channel is zero) | HIT | 54 terms, 0 baryon-violating, 0 `H_u H_d`; the propagator element zero for `N = 1` to `64` |
| C6 (the Higgsino mass is forbidden until `Z_4^R` breaks) | HIT | counts 0 and 1 |

## Reported, not staked

- The 202 survivors without a solution all have the four-dimensional triplet mass above the unification scale; no tower of this kind can serve them. None needs a cutoff above the Planck mass.
- `M_c` over the survivors with a solution: `6.33e15` to `1.61e16` GeV, median `8.13e15`. `M_s`: `8.94e15` to `3.31e16` GeV, median `1.21e16`.
- Matter on the unified wall is not settled by the proton. The `e+ pi0` lifetime there has median `2.26e34` yr counting levels sharply and `2.92e34` with the zeta rule, either side of the bound, and the survivors split (55 % below under one rule, 39 % under the other). C4's sharp fraction is `0.05` above its band's edge; graded with the first level alone it is `0.5484`, the same verdict.
- With the zeta rule the median boundary scale is `9.70e15` GeV; the cutoff does not depend on the rule.
- The engine's mismatch at the plain meeting (`0.0675` at the median) is partly a two-loop difference. A tower of complete multiplets, which does nothing at one loop, removes it near 60 levels by weakening the coupling. The stake's truncation (two-loop terms on the Higgs levels only) is sound for the short tower it stakes and not for a long one.

## Owed

- The order-one factor for the second set of heavy vectors (`X'`, `Y'`) in the unified-wall lifetime; it could move the zeta-rule value below the bound.
- The states left by the brane's breaking of Pati-Salam, and the masses of its own leptoquarks and `W_R`, which conserve baryon number.
- The coefficient in `mu = c m_3/2`, against SPECTRUM1's window of `2.6` to `19` TeV.
- The proton beyond tree level on the horizon wall.

## Credit, checked against the papers (2026-12-01)

The stake cited these from memory. Each arXiv record was opened after the run; titles, authors and journal references match.

- Kawamura, "Gauge Symmetry Reduction from the Extra Space S^1/Z_2", hep-ph/9902423, Prog. Theor. Phys. 103 (2000) 613; "Triplet-doublet Splitting, Proton Stability and Extra Dimension", hep-ph/0012125, Prog. Theor. Phys. 105 (2001) 999: five-dimensional SU(5) on `S^1/(Z_2 x Z_2')` with the triplet split from the doublet by parity.
- Altarelli and Feruglio, "SU(5) Grand Unification in Extra Dimensions and Proton Decay", hep-ph/0102301, Phys. Lett. B 511 (2001) 257.
- Hall and Nomura, "Gauge Unification in Higher Dimensions", hep-ph/0103125, Phys. Rev. D 64 (2001) 055003: the orbifold's doublet-triplet splitting, and dimension-five proton decay absent under an exact `U(1)_R`. "Gauge Coupling Unification from Unified Theories in Higher Dimensions", hep-ph/0111068, Phys. Rev. D 65 (2002) 125012. "A Complete Theory of Grand Unification in Five Dimensions", hep-ph/0205067, Phys. Rev. D 66 (2002) 075004.
- Barbieri, Hall and Nomura, "A Constrained Standard Model from a Compact Extra Dimension", hep-ph/0011311, Phys. Rev. D 63 (2001) 105007.
- Dermisek and Mafi, "SO(10) grand unification in five dimensions: Proton decay and the mu problem", hep-ph/0108139, Phys. Rev. D 65 (2002) 055002: SO(10) reduced to Pati-Salam on one brane by the orbifold, no dimension-five proton decay.
- Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange, arXiv:1009.0905 (the `Z_4^R`; read in RCHARGES1).

**CONVERGENT FINDING (C5):** the triplet has no zero mode and the dimension-five operator vanishes by an R symmetry. That is Kawamura's and Hall and Nomura's result; this engine reached it by its own count with the discrete `Z_4^R`.

**Where this run differs from the published models.** Hall and Nomura's tower is long: a compactification scale near `5e14` to `1e15` GeV and a cutoff near `1e17` GeV, a ratio of 100 to 200, with `alpha_s = 0.118` predicted, and an `e+ pi0` lifetime within about an order of magnitude of the limit. Dermisek and Mafi find the dimension-six decay enhanced. This engine's survivors select a short tower (`M_s/M_c = 1.28`, `M_c` near `8e15` GeV), a tower of 100 levels gives them `alpha_s = 0.1087`, and with matter on the Pati-Salam wall the dimension-six amplitude is zero at tree level. The survivors' superpartner thresholds already do most of what the long tower does in the published models; a run of this instrument at Hall and Nomura's own spectrum, to reproduce their `0.118`, is owed before the difference is read as more than that.

Giudice and Masiero, Phys. Lett. B 206 (1988) 480, is cited for C6 and was not opened.
