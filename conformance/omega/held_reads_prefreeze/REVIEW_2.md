# REVIEW_2: HELD-READS-1 v2 and HELD-READS-2 v2

Scratch checks, all off the staked points (spinor lattices 20, 24, 28, 36; flavour lattices 6 and 8 with parameters other than `a = 0.01`, `delta = h = 0.02`, `chi = pi/3`; nothing at the 32-lattice). Same instrument as round 1 (validated against MASS-PERIOD-1's place-0 counts).

## Round-1 findings: closed or open

| item | status | note |
|---|---|---|
| 1 Result A price | closed | A-flat / A-varies; reporting bar `1e-2` is not a table edge. |
| 2 Result B labels, control | OPEN (replaced by R2-1 below) | the control is now a rank test whose null is wrong. |
| 3 word places | closed | |
| 4 empty period classes | closed | full-lattice carrier plus G7. See R2-9 for the origin mode's effect. |
| 5 C4 threshold | OPEN (R2-2) | rank form adopted, chance level wrong, outcome fixed by structure. |
| 6 G6 real places | closed with NOTE R2-8 | |
| 7 tick width | closed | G8, C3 reduced. |
| 8 harmonics both readings | closed in form, OPEN in the chance (R2-3) | |
| 9, 10, 11, 12 | closed | |
| 13 read channel, windowed read | closed in form; new problem R2-5 | |
| 14 ledger | closed | `Z_n` linear, closure gate E7. |
| 15 single-mode return | closed with NOTE R2-11 | |
| 16 packet-averaged speed, L = 256 | closed | |
| 17 branches | closed in form; R2-6, R2-7 | |
| 18 truncation control | closed in form; R2-5 | |
| 19 uniform pump makes H1..H4 gateable | closed | |
| 20 plants | OPEN (R2-4) | E5, E6 are predictions, not gates. |
| 21, 22, 23, 24, 25 | closed | |

## New findings

### HELD-READS-1 v2

**R2-1. BLOCKER. The `22/455` chance is wrong, and the rank test cannot tell a form exclusive to a place from the null: the words are structurally extreme.**
Computed off-point (spinor, beat P, free = beat axis parallel to `e_a` to `1e-9`, `T(U)` as the stake defines it, geometry only, G10 ignored), all 455 triples, lattices 20, 24, 28, 36:
- `T(W)`, `W = {0, 5, 10}`: `0` at 20, 28 and 36; `48` at 24. In every case it is the smallest of the 455 values (unique minimum at 24 and 28; lattice 28: `F(0)`, `F(5)`, `F(10)` along every axis are each contained in the union of the other two).
- `T` takes only 20 distinct values at 20, 28, 36 and 45 at 24, so ties are massive; "among the 11 smallest" is undefined on ties.
- The equal-spaced triples `{j, j+5, j+10}` for `j = 0..4` give `[0, 600, 216, 24, 600]` (lattice 20) and `[0, 888, 312, 24, 888]` (lattice 28). The statistic is a deterministic function of the offset within the frame, not a draw.
So (a) the places are not exchangeable and `22/455 = 0.048` is not a chance level; (b) B-marked will fire, by structure: the words hold the fewest place-exclusive free modes of all triples, because the frame boundaries share their free modes. That is a derivable fact about the frame (a palindromic frame and a cyclic axis order), not a finding that a form exists only at a read place. It is also the opposite of what the owner's idea needs: the words are where forms are NOT exclusive.
Replacement for Result B:
> **Result B (persisting forms exclusive to a place).** Define `E(u, a; U)` and `T(U)` as in section 8 but compare only triples of the same shape: the five equal-spaced triples `U_j = {j, j+5, j+10}`, `j = 0..4` (`U_0 = W`). Report `T(U_j)` and, for every single place `u`, the exclusive count `E(u, a) = |F(u,a) \ union of F(w,a), w != u|` over all other 14 places.
> - **B-structural.** `T(W)` is the smallest of the five `T(U_j)` (ties counted against the claim "words are special": the words must be strictly below the other four). Prediction, derived by the frame's structure, not a chance level; reported with `T(U_j)` and which of the claims below holds.
> - **B-exclusive.** Some off-word place `u` has `E(u, a) > 0` on some axis (a persisting form held by one read place alone). Reported with the count, class, axis and place. This is the sentence that bears on the owner's "specific points".
> The two are independent flags, both reported. Delete the `22/455` and the "11 largest or smallest" language.
Note on the owner's question: Result B-exclusive is the only quantity in either stake that can say "a form that exists only when read at this place"; make it the headline and say that off-point it is non-empty and uninformative for word versus off-word, because it is nonempty at every place.

**R2-2. FIX. C4's `3/91` is not a chance level; the statistic is fixed by the sub-step list and cannot fail except through a bug.** I computed `D2(p)` for `p = 1..14` from the closed form at four off-point parameter sets (lattices 6 and 8, `a, delta, h, chi` varied). In all four the order of places by `D2` is the same: top five `[3, 12, 9, 7, 5]` up to order of the first three, `D2(5)` is always rank 5 and `D2(10)` always rank 14, and `D2(p) = D2(15 - p)` for `p = 1..4`. So the rank of the words is a property of the sub-step angle sequence (the middle sub-steps carry weight 2 and the axes cycle), the 14 values are not exchangeable, and `3/91` has no meaning. "Both words among the three largest" cannot happen; the plant (v) still convicts it because it moves the value by orders of magnitude.
Replacement:
> **C4 (derived, not conjecture).** The `D2` order of the 14 places is a function of the 15 sub-step weights `g_s(k)` alone and is computed from the closed form (D2) before the run; the run must reproduce it (`|run - closed| < 1e-12`). "The rent does not mark the words" is then the statement that `D2(5)` and `D2(10)` are not among the three largest; if they are, the sub-step structure marks them. The `3/91` chance level is removed.
Because it is derived, plant (v) is the only live test of C4 and it is a plant, not a conjecture: say so.

**R2-3. FIX. The harmonic comb counts `n_m` and the chance `32/1440` are wrong, and the null has the same structural problem as R2-1.** Integer phases `s = 0..14` for a comb of spacing `15/m` give distinct combs `s mod (15/m)`: `n_2 = 15`, `n_3 = 5`, `n_4 = 15`, `n_5 = 3`, `n_6 = 5` (spacing `7.5`, `5`, `3.75`, `3`, `2.5`), not `8, 5, 4, 3, 3`. For `m = 3, 5` (spacing a multiple of the frame, 5, or a divisor of 15) the comb at `s = 0` is aligned with the frame exactly as `W` is in R2-1, so `Hs-marked` is again decided by structure and `prod 2/n_m = 0.022` is not a probability. Replace with the same device: report `C(m, s)` for all distinct combs, state which `s` the frame's alignment singles out (`s mod 5` for `m = 3`), and drop the "chance" sentence. Result H (price) is fine as drafted.

**R2-4. FIX. G10's persistence test is not long enough for the weakest non-free modes, and can turn red on a correct instrument.** The half-life of 41 beats is the flavour carrier's, with a pump cut, and is not the relevant scale. For a spinor mode whose beat axis makes angle `theta` with `n`, one read of width `h` multiplies the length of its Bloch vector along the beat axis by `1 - (1 - e^{-h}) sin^2 theta` per beat (the rest rotates and stays bounded), so the overlap with the free evolution after `N` beats loses about `N h sin^2(theta) / 2`. Measured gaps: MASS-PERIOD-1's place-0 record has the nearest non-free mode of beat P at `sin theta = 4.5e-3` (`4.648e-3` axis 2, `4.534e-3` diagonal); my off-point lattices give nearest-miss values from `7.7e-4` (lattice 36) to `8.5e-3` at off-word places. With `h = 0.02` and `N = 4000`: loss `= 4000 x 0.02 x (4.5e-3)^2 / 2 = 8e-4`, which is BELOW G10's `1e-3`; at `7.7e-4` it is `2.4e-5`. So "every mode counted as not free loses more than `1e-3`" fails for correctly classified modes. Also the stake does not state `h` for the spinor read.
Replacement for G10:
> **G10 persistence is the map's own.** For every mode counted free (`sin theta < 1e-9`), the overlap after `4000` beats exceeds `1 - 1e-9`. For every counted not free, the overlap after `N` beats equals the 3x3 map's prediction (rotation times read damping, built independently of `persists`) to `1e-10`, and the prediction's loss exceeds the bar `1e-9` for the free class by at least `10^3` at the smallest non-free `sin theta` of the run (report that `sin theta`, and `N h sin^2 theta / 2`). `h` is stated in the stake (`0.02`, as RENT-CUT-1). The free/not-free classification is not touched: the free bar `1e-9` is six orders below the nearest miss.
(Plant (xi) is then caught by the prediction comparison, not by a loss threshold.)

**R2-8. NOTE. G6(b) is correct only if the share is additive over sub-steps.** `F(i + f) = F(i) + f (F(i+1) - F(i))` to `1e-10` holds if the drive's share is a sum of per-sub-step terms linear in each turn angle (true for rotations about one axis at first order, as in the flavour carrier), and may fail at finite Richardson `T` by a truncation error. State the derivation or give G6(b) the bar of the Richardson remainder (the record's `E_a`, `E_b`, three-point values differ at `1e-4`).

**R2-9. NOTE. The origin mode changes G3-style decay tables on the full 32-lattice.** D3 puts one mode with eigenvalue `1` (`k = 0`) in the 32-lattice. In the held algebra it has no decay after the cut: the cut curve tends to `1/32,768 = 3e-5` of the held value, not to zero. RENT-CUT-1's records (half 41, tenth 153, hundredth 340, last rate `3.567e-3`) are the half-offset lattice's; the stake keeps G3 there, but any rate "from beats 4000..5000" on the full lattice is `0`. State that the last-rate row is half-offset only.

### HELD-READS-2 v2

**R2-4b. FIX. E5, E6 and E5's plant are predictions, not gates.** Plant (vi) (amplitude read) names "E6, G2"; but H1..H4 hold for any linear read (an amplitude damping is linear), so G2 cannot convict it, and E6 is not a gate. Plant (x) (pump weighted by `1 + 0.1 sin k`) names E5 which is also not a gate. Fix: add gates, with positive and null controls:
> **G10 free axis wave.** The D8 axis wave read at its place: `C = 1`, rent `0`, single-mode return `1` to `1e-12`, `Delta Z_read = 0`. (null, known zero)
> **G11 steady-state momentum.** Uniform read, uniform pump: `|Z_1(rho_ss) - Z_1(rho_star)| < 1e-12` (E5). Plant (x) must break it; the staggered read (positive control, G7) must not satisfy it.

**R2-5. BLOCKER. The windowed read's exchange is an artefact of how the window is built, and is certain; Q-zero cannot occur for any state touching the edge.** `K_i' = Pi K_i + (1 - Pi) delta_{i0} I` with `K_0 = sqrt((1+e)/2) I`, `K_1 = sqrt((1-e)/2) sigma_n` (the two-Kraus form of the dephasing read) acts on a bond between a window site and an outside site as `K_0'` times the bond block: factor `a = sqrt((1+e)/2)` on the inside and `1` outside, with the `K_1` branch killed. So each edge bond's coherence is multiplied by `a = 0.995` (for `h = 0.02`), and `Delta Z_read = (a - 1) x (Re of the edge-bond coherences)`, nonzero for every state with weight at an edge, regardless of anything physical about reading, and its size is set by the choice `K_0 = sqrt((1+e)/2) I` outside as `I`. Consequences: (a) Q-exchange is guaranteed for every moving class (the flux reaches the edge on a ring); the branch cannot fail and Q-zero is unreachable; (b) C3 (edge dominates, `w_r = 16` versus `128`) is true by construction; (c) a smooth window `h(x)` would give an exchange set by the gradient, a different number. The result "the read exchanges momentum" is then a statement about a sharp-edge construction.
Replacement and additions:
> Add a **smooth window** row: `h(x)` rising over 32 sites (a raised cosine), same `h` inside. Add the derived prediction `Delta Z_read = (sqrt((1 + e)/2) - 1) x Sum over edge bonds of Re(Z_bond)` for the sharp window (E8, DERIVED, gate to `1e-13` against the ledger), so the sharp window's exchange is explained rather than discovered. **Q-exchange is then read as "the read exchanges what the edge formula says plus an excess": branch `Q-excess` if `| Delta Z_read(smooth) |` at the smoothed edge exceeds `100 phi`, `Q-edge-only` if the smooth window gives below `100 phi` while the sharp one exceeds it.** Exclusive, exhaustive over the rows with `w_r < L`.
Without this the stake cannot distinguish "a read at one place exchanges momentum with a held state" from "a truncated measurement leaves a bond mismatch".

**R2-6. FIX. Result Q ranges over rows it must not include.** "at every class, place, `w_r` and `sigma_k`" includes `w_r = L` (the gate null) and the staggered control. State "rows with `w_r < L`, not the controls".

**R2-7. FIX. The bars of C3, `10x`, and the floor multiplier `100`, are chosen.** `100 phi`: derive it as "four orders above the largest ledger residual, so that a value cannot be a rounding accumulated over the longest run" and state `phi` is measured at the run's length (`4000 + 5000` beats), not at a short run: residuals grow with length. C3's factor `10` becomes the ratio predicted by the edge formula (R2-5), compared to `20 %`.

**R2-10. FIX. Parameters are missing.** The stake does not state `h`, the read axis `n` (along `e_a`? the diagonal?), the beat's `k_perp` per class, `k_0` per class, or how the 8 representative modes are chosen after the class census. Without them the run is not one run. State `h = 0.02`, `n = e_a` for each of the three axes (the diagonal is "none free" at place 0 per MASS-PERIOD-1 and is a null row), `k_perp` = the transverse components of the class's representative mode, `k_0 = k_a` of it.

**R2-11. NOTE. `F_N` is defined on `rho(k_0, k_0)` as a number.** For a pumped state `rho(k_0, k_0)` is a 2x2 spin block; define it as the overlap with the block's first value `Tr(P_v rho(k_0,k_0))` where `P_v` projects on the target's Bloch state, and say it equals `1` for a free mode and for the target before the read.

## Direct answers to your four questions

- **Is `22/455` right, can a rank test tell a persisting form exclusive to a read place from the null?** No. The 455 triples are not exchangeable and `T` is almost all ties (20 to 45 distinct values); `T(W)` is the unique minimum off-point at 24 and 28 and tied-minimum 0 at 20 and 36, set by the frame, so B-marked will fire on structure, and the rank test cannot separate "special places" from "frame alignment". Use the equal-spaced triples and report the per-place exclusive count (R2-1).
- **Are `3/91` and the `100x` null-floor bars derived and able to fail?** `3/91` no: the rank of `D2(5)` is 5 and of `D2(10)` is 14 at every parameter set tried; the statistic is derived, not chance (R2-2). The `100 phi` rule is derived in form (null floor) but the multiplier is chosen, and the branch it governs cannot fail because the sharp window's exchange is guaranteed by the edge construction (R2-5, R2-7).
- **Is G10's persistence long enough against the 41-beat half-life?** No, and the 41 is the wrong scale: a spinor mode's loss per beat is `h sin^2 theta`; at the record's nearest miss (`4.5e-3`) and `h = 0.02` the 4000-beat loss is `8e-4`, below the stake's `1e-3`; compare to the map's own prediction instead (R2-4).
- **Does every outcome land in one branch?** HELD-READS-1: Result A, B (once replaced), H, Hs: yes as ordered, apart from ties in B (R2-1) and the `n_m` counts (R2-3). HELD-READS-2: Q is exclusive and exhaustive only over `w_r < L` rows (R2-6); with the smooth-window flags (R2-5) it needs the two-flag form.

## Verdicts

- **HELD-READS-1 v2: NOT CLEAN.** 1 BLOCKER (R2-1), 3 FIX (R2-2, R2-3, R2-4), 2 NOTE (R2-8, R2-9). All round-1 items closed except Result B (replaced by R2-1) and C4's chance level (R2-2).
- **HELD-READS-2 v2: NOT CLEAN.** 1 BLOCKER (R2-5), 4 FIX (R2-4b, R2-6, R2-7, R2-10), 1 NOTE (R2-11). All round-1 items closed except plant coverage (R2-4b).
