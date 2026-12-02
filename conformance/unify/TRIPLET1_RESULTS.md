# TRIPLET1_RESULTS: the colour-triplet Higgs sector of the frame's SO(10)

Run: `examples/triplet1.rs` on 3851 SPECTRUM-1 survivors, `tan beta = 48.9`, PDG24 inputs, two-loop gauge and Yukawa running, DR-bar at `m_S = T_SUSY`, and each survivor's own superpartner masses as thresholds. Output: `TRIPLET1_RUN.txt`. Stake: `TRIPLET1_STAKE.md` and its amendment, written before the run.

## The finding

The measured couplings fix the colour-triplet Higgs mass. Across the survivors, `M_HC` has a median of `6.17e15` GeV (range `4.40e15` to `1.65e16`), which is `0.37` of the MSSM-only crossing. At that mass, `p -> K+ nu-bar` has a median lifetime of `6.6e26` yr and a maximum of `4.3e28` yr. Every survivor sits at least `1.4e5` below Super-Kamiokande's `5.9e33` yr.

The Dimopoulos-Wilczek texture of the SO(10) does not escape this. Once the three couplings are required to meet, `M_eff = m^2/M'` returns to arm A's `M_HC` within 10 % at every ratio `M'/m` from `1e-3` to `100`. Gauge unification fixes the suppressed operator just as it fixes the unsuppressed one.

The rest of the SO(10) spectrum would have to supply `Delta K = 3.06` at the median survivor to clear Super-K. That equals a shift in `alpha_s(M_Z)` of `24 sigma` (`26 sigma` for Hyper-K).

The frame's charge rules do not exclude the triplet reads. Each triplet component of the 10 has charge-allowed 16 bilinears (`T`: 3, `T-bar`: 2). `16 x 16 = 10 + 120 + 126` with one 10, so doublet and triplet reads share one coupling. Of the frame's routes past the dimension-five channel, only TRIPLET-C1 ("a read is a colour-singlet record") is left. The engine does not test it yet.

## Verdicts

| Stake | Verdict | Reading |
|---|---|---|
| T1 (identity, engine / F1 in `[0.8, 1.25]` at five `m_S`) | MISS | Ratios: `1.452, 1.436, 1.343, 1.137, 1.112`; median over survivors `1.41`. The two-loop running cancels the one-loop species shift, as the amendment's first reading anticipated. F1 holds with all partners at one scale (T2's `7.84e15` against F1's `7.9e15`). |
| T2 (values) | HIT | At 1 TeV with one scale: `7.84e15` (band `[6.0e15, 1.0e16]`). Survivors: median `6.17e15` (band `[1.5e15, 8e15]`), min `4.40e15 > 1e14`, max `1.65e16 < 5e16`. |
| T3 (alpha_s at ±1 sigma) | HIT | `+1 sigma`: x`1.364` (band `[1.26, 1.54]`). `-1 sigma`: x`0.729` (band `[0.65, 0.79]`). `±3 sigma`: x`2.53`, x`0.382`. The electroweak inputs move `M_HC` by up to `4.8 %`. 529 of 3851 survivors have their threshold-shifted `M_G` inside the epoch `[1.25e16, 1.85e16]`. |
| T4 (lifetime K+ nu-bar) | HIT (HIT-BELOW against Super-K) | Median `6.60e26` (band `[5e25, 1e27]`), max `4.29e28 < 4e29`, all below `5.9e33`. Clearing Super-K at the median survivor needs `M_HC = 1.87e19` GeV, inside `[1e19, 3e19]` and above the Planck mass `1.22e19`. |
| T5 (e+ pi0 with the triplet on) | MISS | `M_G/M_U` is `0.51 to 1.08` (band `[0.89, 1.05]`). The lifetime ratio to the MSSM-only crossing is `0.076 to 1.44` (band `[0.60, 1.10]`). At low `T_SUSY` the species offsets move the crossing far more than the triplet pair does. The stake's arithmetic counted the pair alone. |
| T6 (DW with gauge unification) | HIT | `M_eff/M_HC(A)` runs from `1.000` to `1.105` over `r = 1e-3 .. 1` at the five representatives (band `[0.85, 1.15]`). At `r = 10` and `100` (reported, not staked) it is `1.000` to `1.0003`. |
| T7 (ratio that clears, no gauge condition) | HIT | Median survivor: `r_SK = 8.93e-4` (band `[5e-4, 2e-3]`). `r_HK(90 %) = 3.84e-4` (band `[2e-4, 8e-4]`). `r_HK(3 sigma) = 4.85e-4`. `M'` at `r_SK` is `1.5e13` GeV. |
| T8 (the offset the rest must supply) | HIT | Median `Delta K = 3.06` (band `[2.8, 3.8]`), which is `23.6 sigma` of `alpha_s` (band `[18, 32]`). Over the survivors it runs from `2.26` to `3.39`. Hyper-K needs `3.39`, or `26.1 sigma`. |
| TC1 (staked: H-C1 MISS) | HIT | The enumeration matches the pre-run arithmetic exactly: `T` 3 (`QQ`, `u^c e^c`, `d^c N^c`), `T-bar` 2, `D` 2, `D-bar` 2. Hypothesis H-C1 itself fails, as staked. |
| TC2 (one coupling) | HIT | `16 x 16 = 126 + 120 + 10`, each with multiplicity 1. |
| TC3 (H-C2) | no verdict staked | It stays the campaign line TRIPLET-C1. |

## Convergent findings

- **The exclusion of minimal SUSY SU(5).** T2 and T4 reach Murayama-Pierce's exclusion (hep-ph/0108104) on the engine's own running and the survivors' own spectra. Their unification interval and the `K+ nu-bar` bound leave a gap of the same kind, here `1.4e5` in lifetime and `M_HC` above the Planck mass.
- **Babu-Barr in SO(10).** T7 recovers the DW suppression as `tau ∝ 1/r^2` with `M' = r lambda <45>`, the Babu-Barr result (hep-ph/9306242). T6 then adds what gauge unification does to that freedom (below).

## New

- **Unification pins the suppressed operator.** In T6, the three Higgs-sector thresholds of the DW texture enter `K` as `-(12/5) ln(M_eff)` at one loop. Gauge unification therefore fixes `M_eff`, not `M'` or `m` separately. The engine's two-loop solve confirms this to 10 % across six decades of `r`. Any suppression has to come from heavy states outside the 10 and 10'; the size they must supply is `Delta K = 3.06`.
- **The e+ pi0 channel at the survivors.** With the triplet threshold on, the median lifetime is `1.43e35` yr and the minimum is `1.03e35` yr. Every survivor is above Hyper-K's 90 % reach of `7.8e34`. The minimum is a factor `1.3` above it.

## Plants

Every plant in the stake is a test in `tests/triplet.rs`: P-reduce, P-epi, P-4.7e27, P-scale, P-1loop, P-fault, P-K, P-MP (both halves), P-DW, P-wrong and P-C. The run also reproduces P-epi's numbers in its own output (`2.305e35` and `9.054e35` yr against RUNNING1's `2.31e35` and `9.05e35`). The P-4.7e27 numbers appear too (`tau(M_U)` median `4.709e27` at the median representative).

## What it opens

- **TRIPLET-C1.** A walk with a read half in which a colour-non-singlet component is read, and a test of whether its record is allowed on the horizon.
- **The heavy SO(10) states.** The 45's octet and weak triplet, the breaking sector, and the `X, Y` bosons. These are priced against `Delta K = 3.06`.
