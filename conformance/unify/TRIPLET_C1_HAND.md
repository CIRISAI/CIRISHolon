# TRIPLET-C1, the hand calculation (2026-12-01): one boundary, and where it sits

A hand calculation at one loop, written down before any engine run and before the stake. The stake (`TRIPLET_C1_STAKE.md`, to follow) re-derives every line independently and turns the numbers below into bands; the engine check is the same arithmetic on each survivor with the two-loop running.

## What it starts from

- `TRIPLET1_RESULTS.md`: unification fixes the colour triplet's mass at a median `M_HC = 6.17e15` GeV; the couplings meet at `M_U = 1.044e16` GeV (partners at 3 TeV, `GANTT3.md` §0).
- `RCHARGES1_RESULTS.md`: the one symmetry that forbids the proton's dimension-5 operator is `Z_4^R`, and no four-dimensional texture keeps it, so the triplet is removed by a boundary.

## A correction to the record's reading of `ΔK`

`ΔK = 3.06` (TRIPLET1 T8) is what a four-dimensional model would need from its heavy states to lift the triplet's effective mass past Super-Kamiokande. With the triplet's zero mode removed at the boundary and the operator forbidden by `Z_4^R`, nothing has to be lifted. The `3.06` is not owed. `engine/SCAFFOLD.md` §10's third residual ("the couplings do not close across scales without more") is closed by this, not by a threshold table.

## The boundary

SU(5) on an interval, the published orbifold form (Kawamura; Hall and Nomura; recalled, not opened): the gauge multiplet and the two Higgs multiplets in the bulk, parities `(P, P')`. Levels at even multiples of the boundary scale `M_c` carry the standard-model gauge states and the doublets; levels at odd multiples carry the `X` bosons and the colour triplets. The triplet has no level at zero.

One-loop coefficients of a level, from the parities: even `(b_1, b_2, b_3) = (6/5, −2, −6)`, odd `(−46/5, −6, −2)`. Their sum is `(−8, −8, −8)`: a complete level does not split the couplings. The differential parts are equal and opposite, `±(16/5, 0, −4)`.

## The two conditions

In four dimensions the couplings fix two masses: `3/α_2 − 2/α_3 − 1/α_1` fixes the triplet's, with coefficient `12/5`, and `5/α_1 − 3/α_2 − 2/α_3` fixes the unification scale, with coefficient `36`. With the boundary, the doublets' running continues to `M_c`, and each level below the cutoff `M_s` adds its differential part. For a cutoff between the first and second levels (`M_c < M_s < 2 M_c`), with `r = M_s/M_c`:

- `M_c / r² = M_HC` (the first condition: `(12/5) ln M_c − (24/5) ln r = (12/5) ln M_HC`)
- `M_c / r^(2/3) = M_U` (the second: `36 ln M_c − 24 ln r = 36 ln M_U`)

So `r^(4/3) = M_U / M_HC` and `M_c = M_U (M_U / M_HC)^(1/2)`.

## The numbers

| | value |
|---|---|
| `M_U / M_HC` | `1.692` |
| `r = M_s / M_c` | `1.484` (inside `(1, 2)`: consistent with one level below the cutoff) |
| the boundary scale `M_c` | `1.358e16` GeV |
| the cutoff `M_s` | `2.015e16` GeV |

With two levels below the cutoff the two conditions give `M_c = 2.47e16` and `1.66e16` and do not agree: the one-level solution is the only one.

**The boundary scale lands inside the frame's own epoch.** The frame's walk puts the origin of matter at `1.25e16` to `1.85e16` GeV (`OBJECT.md`, "The frame's own walk: the measured result"). `M_c = 1.358e16` GeV is in that window, and no number from the frame entered this calculation: only the three measured couplings, through `M_HC` and `M_U`.

## The proton

- `p → K⁺ ν̄`: zero. The triplet has no record at the boundary and `Z_4^R` forbids the operator.
- `p → e⁺ π⁰`, through the `X` bosons, matter on the unified wall: the first level's coupling to wall matter is `√2` times the four-dimensional one, so the effective mass is `M_c / √2 = 9.60e15` GeV, and the lifetime is `(9.60e15 / 1.044e16)⁴ = 0.72` of the four-dimensional value at `M_X = M_U`. Scaled from the engine's survivors (minimum `1.03e35`, median `1.43e35` yr): **`0.7e35` to `1.0e35` yr**, a factor 3 to 4 above Super-Kamiokande's `2.4e34` and at Hyper-Kamiokande's reach (`7.8e34`).

## What is rough here, and what the stake settles

- One loop, medians, and a sharp cutoff: `r = 1.48` means the boundary scale and the cutoff nearly coincide, so the answer is sensitive to how the cutoff is taken. The stake states the cutoff rule and its band.
- The `√2` and the lifetime scaling assume matter on the unified wall; matter in the bulk changes it.
- The construction is SU(5) on the interval; what the 16 and the 10 of SO(10) add is for the stake to say.
