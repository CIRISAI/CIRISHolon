# TRIPLET-C1, the hand calculation (2026-12-01): one boundary, and where it sits

A hand calculation at one loop, written before any engine run. It was derived twice, independently; this file holds the version the two derivations agree on. The stake (`TRIPLET_C1_STAKE.md`) turns the numbers into bands, and the engine check is the same arithmetic on each survivor with the two-loop running.

## What it starts from

- `TRIPLET1_RESULTS.md`, at the median survivor: unification reads the colour triplet's mass as `M_HC = 6.173e15` GeV and the unification scale as `M_G = 8.487e15` GeV.
- `RCHARGES1_RESULTS.md`: the one symmetry that forbids the proton's dimension-5 operator is `Z_4^R`, and no four-dimensional texture keeps it, so the triplet is removed by a boundary.

## `ΔK = 3.06` is not owed

`ΔK = 3.06` (TRIPLET1 T8) is what a four-dimensional model would need from its heavy states to lift the triplet's effective mass to `1.87e19` GeV, past Super-Kamiokande. With the triplet's zero mode removed at the boundary and the operator forbidden by `Z_4^R`, nothing has to be lifted. The `3.06` is not a mismatch of the couplings, and `engine/SCAFFOLD.md` §10's third residual is closed by this, not by a threshold table.

## The boundary

The published orbifold form (Kawamura; Hall and Nomura; Dermisek and Mafi for SO(10) broken to Pati-Salam on one wall; recalled, not opened): the gauge multiplet and the Higgs multiplets on an interval, parities `(P, P')`. Levels at even multiples of the boundary scale `M_c` carry the standard-model gauge states and the doublets; levels at odd multiples carry the heavy vectors and the colour triplets. The triplet has no level at zero.

One-loop coefficients of a level, from the parities (SU(5) form; the two combinations below are the same for SO(10) broken to Pati-Salam): even `(b_1, b_2, b_3) = (6/5, −2, −6)`, odd `(−46/5, −6, −2)`. Their sum is `(−8, −8, −8)`. The differential parts are equal and opposite, `±(16/5, 0, −4)`.

## The two conditions

In four dimensions `3/α_2 − 2/α_3 − 1/α_1` fixes the triplet's mass (coefficient `12/5`) and `5/α_1 − 3/α_2 − 2/α_3` fixes the unification scale (coefficient `36`). With the boundary, the light states keep running up to the cutoff `M_s`, and each level below it adds its differential part. For one level below the cutoff (`M_c < M_s < 2 M_c`), `x = M_s/M_c`:

- `M_s / x² = M_HC`
- `M_s / x^(2/3) = M_G`

So `x^(4/3) = M_G / M_HC`, `M_s = M_G x^(2/3)`, `M_c = M_HC x`.

## The numbers, at the median survivor

| | value |
|---|---|
| `M_G / M_HC` | `1.375` |
| `x = M_s / M_c` | `1.270` (one level below the cutoff) |
| the boundary scale `M_c` | `7.84e15` GeV |
| the cutoff `M_s` | `9.95e15` GeV |

Both scales sit below the frame's epoch (`1.25e16` to `1.85e16` GeV) at the median. Across TRIPLET1's five representatives: the shortest-lifetime one has three levels and `M_s = 3.2e16`; the lowest-`T_SUSY` one has `M_s = 1.41e16`, inside the epoch; the longest-lifetime and highest-`T_SUSY` ones have `M_HC > M_G`, and no tower solves them.

## The proton

- `p → K⁺ ν̄`: zero. The triplet has no record at the boundary and `Z_4^R` forbids the operator.
- `p → e⁺ π⁰`, matter on the unified wall: the heavy vectors' levels sum to an effective mass `(2/π) M_c = 4.99e15` GeV, and the lifetime is `1.2e34` yr, half of Super-Kamiokande's bound of `2.4e34`, when the tower's levels are counted with a sharp cutoff. Counted with the smooth (zeta) rule the boundary scale is `9.70e15` GeV and the lifetime is `2.9e34` yr, just above the bound. Whether this placement is excluded depends on the rule; the cutoff `M_s = 9.95e15` GeV does not.
- `p → e⁺ π⁰`, matter on the horizon wall (where the group is Pati-Salam): every heavy vector's wavefunction is zero there at every level. The tree-level amplitude is exactly zero.

So the boundary that removes the triplet leaves the proton stable at tree level in both channels, with matter on the horizon wall, and the stake says so as an exact count.

## What the stake settles

- The cutoff rule: `x = 1.27` means the boundary scale and the cutoff nearly coincide.
- What the two unsolvable representatives mean for the survivor set (the stake estimates 70 % to 97 % of survivors have a root).
- The Higgsino mass, which `Z_4^R` forbids and its breaking must supply.

## The first version of this file

The first hand version (commit `edd9a4ec`) stopped the light states' running at `M_c`. That put the cutoff's value, `1.358e16` GeV at `M_U = 1.044e16`, in the boundary scale's place, read it as lying inside the frame's epoch, and gave an `e⁺ π⁰` lifetime of `0.7e35` to `1.0e35` yr. The second derivation caught it; the light states run to `M_s`.
