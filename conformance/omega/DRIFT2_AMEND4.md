# DRIFT-2 amendment 4: the ramp gates read by the stake's own bars

2026-12-07. Committed alone, before any rerun of the ramp gate set under it. Under the rulings of 2026-12-07
(`DRIFT2_RULINGS_2026-12-07.md`): the holds are lifted, and choices the lead did not rule are taken by a fixed rule
(the stake's or an amendment's own text stands; where that text gives a bar, it is the bar). The ramp set is what the
bench needs (bench target 2, line BENCH).

## 1. What was seen

The ramp gate set after amendment 3 and the `erf` fix (`drift2/ramp_gates_amend3_erf.txt`): G-RAMP1, G-CONT, G-TEXT,
G-RES red; G-HAND, G-WEYL, G-SHAPE, G-T1, G-ORB green. The bench file (`drift2/bench_reads.txt`, opened after the holds
were lifted): its dip comparisons, printed under the red set as a diagnostic. The rulings draft's Q2, Q3, Q4, Q6 and the
second review's findings on them. Every value below was in view when this was written.

## 2. The repairs

**G-TEXT (the textbook against its first-order law).** The instrument read "As A13" with a bar of `1e-5` relative at
`delta = 1e-3`; A13 gives the first-order law and no bar, and no bar of `1e-5` can hold there, since the law's own
correction is first order in `delta`. A12 states the bar for a first-order law at strength `eps`: `12 eps` relative on
`rho`, and `(12 eps)^2` absolute where `rho` is below `(12 eps)^2`. **New:** G-TEXT's first-order clause reads A12's bar
at `delta`, on `rho = R / (delta^2 / 4)`. Its sudden clause and its energy clause are unchanged.

**G-CONT (the per-beat sum against the continuum law).** The clause compares a relative difference where both sides
fall below rounding (ERF at `x >= 2`: `rho_1` near `1e-31`, `rho_cont` from `1e-42` to `1e-168`). **New:** a derived
rounding allowance is added. `rho_1 = |F|^2` with `F` a sum of `N_t` terms whose sizes sum to `sum |Delta s_t| = 1` (every
shape is monotone); the summation error is at most `e = 2 u N_t` with `u = 1.1e-16`, so
`|rho_1 - rho_cont| <= (1.3 Omega^2/12 + sideband) rho_cont + 2 e sqrt(rho_cont) + e^2`. The relative bar is unchanged.

**G-RES (the per-sub-step drive at one beat).** The gate compared `R_sub(1)/R(0)` with the vertex form factor relative
only, and fails where the form factor is near a zero. **New:** A12's bar as in G-TEXT, `12 eps` relative where the form
factor is above `(12 eps)^2`, and `(12 eps)^2` absolute below it. "The vertex form factor the engine prints" is the
instrument's `vertex_ff`, A12's Floquet sum over `m` from `-3` to `3`; that reading is kept and stated.

**G-RAMP1 (the first-order ramp law).** It has two clauses: the amplitude within `1.3 M2 eps^2/2` (held everywhere,
worst `0.185` of its bar) and, where `|F|^2 > 0.15^2`, `rho` within `12 eps` relative (17 misses, worst `1.68` times, at
large `M2`). The second is the first evaluated at DRIFT-1 TB1's `M2`: an amplitude residual of `1.3 M2 eps^2/2` on an
amplitude `eps |A| |F|` is a relative error on `rho` of at most `1.3 M2 eps / (|A| |F|)`, which is `12 eps` only when
`M2 / (|A| |F|)` is near `9`. **New:** the second clause's bar is `max(12 eps, 1.3 M2 eps / (|A| |F|))`. A12's sentence
that the first-order law holds to `12 eps` relative is recorded as not met at large `M2` (the 17 points, the largest
`20 eps`); line COLLAPSE (P10), which reads `12 eps` as a bar, reads the same derived bar.

## 3. What does not change

Every other gate, every plant, every line, branch, prediction and window, and amendment 2's G-SHIFT, W0, TRAIN and
BENCH-POS, which are still to be built before the bench line can be read (plant 28's check lives in G-SHIFT (d)).
