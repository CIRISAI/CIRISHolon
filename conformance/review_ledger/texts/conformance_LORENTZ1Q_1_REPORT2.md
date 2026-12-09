<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T14:30:23.293Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1q/REPORT2.md -->
# LORENTZ-1Q draft 2 (commit 0612c85a): second review

Scripts: q2.py and q3.py in this directory (my own grid; I also ran lorentz1q WIN syn with log:+-5e-4 and pow:1e-6, and it returned what the draft says).

## A. The eleven findings of round one

1. QP2 did not convict by QG2. CLOSED. The plant is now `5e-4 ln mu` through the tool, and the rule is tested before the window bar. The tool returns QR, log, L = 5.016e-4 (and -4.984e-4), inside 1e-5.
2. A true log up to 3 L_0 passed QG2 into Q3. CLOSED in the order (QR before the window bar) and by the `|K L_j(Wb)|` term, but see finding 4 below (N still undercovers a log the detector misses).
3. The L_j threshold was below the spurious level. CLOSED. The persistence rule gives 0 false runs of 486 no-log curves at |c4|,|c5| <= 5 (max |L(Wb)| = 5.7e-5) and at <= 20 (max 2.2e-4). Both match the draft's numbers.
4. "Monotonic" did not discriminate. CLOSED (dropped).
5. QP3 was classified QR with no kind. CLOSED in form (kind power; the tool returns QR power for pow:1e-6, ratio 2.005). Whether the label can be trusted: finding 5.
6. QG4's extension was vacuous. CLOSED by removal. The carried PG3 (0.144 against 0.19) is arm P only and tests nothing at the new regulators; a 1/mu term in A that cancels in delta does not matter, and one that does not cancel is a power QR. Nothing further owed.
7. Two tolerances can both miss a feature. OPEN, now finding 2 (BLOCKING) because the integrator is new.
8. Noise sensitivity. CLOSED. For both halving windows Wa and Wb the row sums are 15.0 (x) and 25.97 (L), as the draft says; 1e-6 gives 1.5e-5 and 2.6e-5. This holds only if the piece error is 1e-6; see finding 1.
9. Outcome gaps. CLOSED except finding 7 below.
10. PG5 dropped. CLOSED (capped counts reported; QG1 measures).
11. "96 pieces". CLOSED (statement removed).

## B. New findings

1. BLOCKING. The tolerance is absolute on the integral of the difference, not on A or B, so a piece's error grows as 1/mu.
   - Sentence (section 1, Settings): "S1: tolerance `3e-6` ... S2: tolerance `3e-7`", and (QG1) "Every piece at k = 5 .. 9 agrees between S1 and S2 to `1e-6`".
   - `big_a_img_ls` (lorentz3.rs) passes `tol` to `sig_diff_img_ls`, which gives `integrate_logsph_par_n(..., tol*(2 pi)^3, ...)` on `loop(zb) - loop(1)`, then returns `A = -d/(zb - 1)`. The error bound on A is `tol/(1 - zb)`. At mu_9 = 3.9e-4 and zb = exp(-n mu) this is `tol * 2.6e3 / n`. Over k = 3 to k = 9 the factor grows 64-fold.
   - The same holds for B: `b = i (sp_j - sm_j) * 0.5 / v[j]` with `v` from `walk_matrix(list, p)`, `p = 0.8 mu`, so `v` is `O(p)` and the absolute tolerance is again divided by `O(mu)`.
   - The cost "flat in mu" (2.58e6, 2.81e6, 2.92e6 boxes) is what an absolute tolerance on a shrinking integrand gives. The diff integral at k = 9 is about `0.17 (1 - zb)`, near 2e-4 against a tolerance of 3e-7 (1.5e-3 relative).
   - Consequences: QG1 at `1e-6` on A either fails (Q1, the run is wasted) or passes by luck on a conservative error estimator, and the 15 eps / 26 eps analysis of QG1 then does not bound anything.
   - Replace with: "The tolerance is on the piece. For A the integral is run at `tol * |zb - 1|`, for B_j at `tol * 0.8 mu`, so that S1 is `3e-6` and S2 `3e-7` on A and B_j." Re-measure the boxes at k = 9 under this rule (the count will grow by the factor above) before freezing.

2. BLOCKING. Nothing tests the new integrator at small mu, and an error that is proportional to the number of slabs is a spurious logarithm.
   - Sentence (QG0): "At k = 0 .. 3 at S1 the new path reproduces to 1e-6 ..."; (QG1): "agrees between S1 and S2".
   - QG0 holds only at mu >= 0.025, where there are 3.7 e-folds between mu and 1. At k = 9 there are 7.7. A per-slab bias `delta` (an estimator that accepts early at the minimum depth, a Jacobian or share error that is mu-dependent) gives `delta * ln(1/mu)` in A, which is exactly the observable. S1 and S2 share the tiling, the minimum depth (3 levels, `d + 1 >= 3`), the equal share per slab and the 4^3 Gauss rule, so a miss common to both passes QG1.
   - I read the geometry and it is right. The eight cubes of half-width pi/2 on `{0, pi}^3` tile `[-pi, pi)^3` exactly (volume `8 pi^3`); six pyramids per cube cover it once; `l = c + s (u, v, +-1)`, `s = e^t`, gives `d^3 l = s^3 dt du dv`; the share is `tol/(8*6*4*nslab)` per box group and every group is accounted for; the wrap's jump at `l_j = pi` in the cubes centred on pi falls at `u = 0` or `v = 0`, a quadrant face, never inside a box. So there is no fault I can name; the risk is untested rather than found.
   - The dropped part is negligible: `s < rmin = 1e-8 mu` has volume `8e-24 mu^3`, the photon is `1/(l^2 + mu^2)` so the integrand there is bounded by `1/mu^2` times the fermion factor, and the error is `1e-24 mu` times an `O(1)`; dividing by `1 - zb = O(mu)` leaves `1e-24`. Even a 1/l^2 pole without the mass gives `4 pi rmin = 1e-7 mu`, below `1e-9` on A. S1 against S2 does vary rmin by 100, which is a fair check of it.
   - Close it with an exact test, cheap and with no new physics: integrate with `integrate_logsph_par_n` the function `f_1 = 1/(sum_i sin^2 l_i + mu^2)` and the function `f_2 = (sum_i sin^2 l_i + mu^2)^(-3/2)` over the zone, at all ten mu, at S1 and S2. Both have regulator-width peaks at all eight points of `{0, pi}^3`. Exact values: `int f_1 d^3 l / (2 pi)^3 = int_0^inf e^{-mu^2 t} [e^{-t/2} I_0(t/2)]^3 dt` and `int f_2 d^3 l / (2 pi)^3 = (1/Gamma(3/2)) int_0^inf t^{1/2} e^{-mu^2 t} [e^{-t/2} I_0(t/2)]^3 dt`, the second growing as `(4/pi^2) ln(1/mu)`, so a per-e-fold bias shows as a wrong coefficient. Gate: both agree to `1e-6` (relative to the piece tolerance) at every mu. Add as "QG0b" and carry to arm C by a wrapped, non-periodic variant if wanted.
   - Cheaper than a new third setting (a different slab offset and axis order would need code): this one needs only an example file.

3. MINOR. The ten-regulator resolution paragraph is correct as arithmetic and I reproduced it.
   - 486 = 6 permutations x 81 grid points. With no logarithm, 0 runs at `|c| <= 5` and `<= 20`; `|L(Wb)| <= 5.7e-5` and `2.2e-4`. With `1e-3 ln mu`: 486 of 486 run at both ranges. With `3e-4`: 486 of 486 at `<= 5`, 216 of 486 at `<= 20`. With `1e-4`: 0 of 486 at both. With `1.5e-4`: 212 and 54.
   - What the sentence omits: the resolution at `|c| <= 20` is `1e-3`, not `3e-4`. The draft writes both; say so ("`3e-4` for `|c| <= 5`, `1e-3` for `<= 20`") and that the grid is of the form the draft assumes, not of the run's curve.

4. MINOR. N is not a bound on a logarithm the detector misses.
   - Sentence: "`N_x = 3 max(...) + |K L_j(Wb)|` ... the last term is what a logarithm of the size the detector reads would move the intercept by."
   - The term uses the read `L_j(Wb)`, which the higher terms contaminate downwards. Among no-QR curves with a true `a ln mu`: worst `|x(Wb) - c0| / N` is 1.58 (`a = 1e-4`, `|c| <= 5`), 1.08 (`2e-4`), 3.14 (`3e-5`); at `|c| <= 20` it is 2.3 (`1e-4`), 4.0 (`2e-4`), 1.3 (`5e-4`). The other families sit below 1 (1/mu 0.55, sqrt(mu) 0.24, 1/sqrt(mu) 0.47 except one cell at 1.40; ln^2 mu 1.9 at the smallest amplitude; ln ln mu 13 at `1e-3`).
   - So Q3/Q5 with `D > N` can be wrong by up to 4 N, and Q4 can hide a log. Use a floor from the stated resolution: `+ |K| max(|L_j(Wb)|, L_res)` with `L_res = 3e-4`, i.e. a floor of `2.8e-3`. This is 3.7% of D = 0.0765 and is honest.

5. MINOR. The kind label is trustworthy only for `|c4|,|c5| <= 5`.
   - Sentence: "a logarithm where `|L_j(Wb)| <= 1.5 |L_j(Wa)|` ... a power where not."
   - Your 108 of 486 (at 3e-4 with `|c| <= 20` I find 54, at 1e-3 108) are the contamination of `L(Wa)` by `c4 mu^2 ln mu`: with a true log of `1e-3` the ratio `L(Wb)/L(Wa)` spans `0.70` to `2.97`, and with a true `1e-6/mu` it spans `1.55` to `2.94`. At `|c| <= 5` the ranges are `0.89`-`1.16` (log) and `1.86`-`2.17` (1/mu): separate.
   - Other forms: ln^2 mu gives ratio 1.08-1.12, ln ln mu 0.93-0.97, 1/sqrt(mu) 1.42-1.44, mu^(1/4) 0.83, sqrt(mu) 0.70. All of them are labelled log. Only 1/mu is labelled power.
   - Replace with: "the ratio `L_j(Wb)/L_j(Wa)` is reported. Between `0.5` and `1.5` the running is log-like (this does not separate `ln mu` from `ln^2 mu`, `ln ln mu` and `mu^(-1/2)`); above `1.8` it is a power (`1/mu` gives 2.0); in between it is undetermined. The labels are made at `|c4|,|c5| <= 5`, not beyond." And in QP2/QP3 stake the ratio as well as the label.

6. MINOR. QR also fires on a correction that converges.
   - Sentence: "The arm has no regulator-free speed shift."
   - `a sqrt(mu)` with `a = 0.1` returns QR (60 of 150 cells at `|c| <= 20`), `a mu^(1/4)` with `a = 0.01` does too, although both tend to a number (the last read, `x(Wb)`, is within `5.9e-4` and `8.7e-4` of it). The ratio tells them apart: 0.70 and 0.83 are below 1 (a decaying correction shrinks as mu falls), a log is about 1, a power above 1.
   - Add to the QR sentence: "where `|L_j(Wb)| < |L_j(Wa)|` by more than the tolerance of the ratio (`< 0.85`) the running decays; `x_j(Wb)` is then reported with N as a number and the decay noted." Otherwise QR claims too much for the slowly converging case. Not blocking because the label is reported.

7. MINOR. Outcome logic.
   - Complete per arm and across arms for QR and numbers, with these loose ends: (a) "both are QR and the sets of running axes differ" covers sets, but QS "agreeing to `1e-4 + |La - Lb|`" is not defined per axis: say "on each running axis"; (b) QR with `La * Lb < 0` and both above `1e-4` (an oscillation) is not QR and goes to the number branch with `|K Lb|` in N: that is acceptable, say it; (c) "Where arm C is QR, `D_1` is the value of a fit on `mu >= 0.025`" is fine.
   - The tool prints `window_term` and `log_term` but not the S1/S2 term of N; add it so the tool computes the whole N.

8. MINOR. QG0 compares arm C with LORENTZ1's stored pieces at tolerance `1e-5`.
   - Only `A(0.025)` is known to be unconverged; the other fifteen arm C pieces are checked at `1e-5` only in the eight-image form. If QG0 fails by `1e-6` on an arm C piece, say which side is suspect: run the new path at `1e-6` on that piece before the verdict.

## C. The three questions asked

(2) The resolution paragraph's numbers: reproduced (above, finding 3). The kind label is not trustworthy beyond `|c| <= 5`: finding 5 gives the replacement.

(3) Can a 1/mu, 1/sqrt(mu) or ln^2 mu term come out as a number? Not above its detection amplitude, and the bias is covered by N below it in my test: `1/mu` runs from `1e-7` (ratio 2.06) and for smaller `a` the bias is `0.14 N` to `0.55 N`; `mu^(-1/2)` runs from `1e-5` and below it is `0.2 N` to `0.5 N` (one cell at 1.4); `ln^2 mu` runs from `1e-5` and below it `0.5 N`, except at `1e-7` where one cell is `1.9 N`. They are labelled log (the last two) or power (1/mu); `ln^2 mu` and `mu^(-1/2)` are labelled log. The failures are the log with a small `L` (finding 4) and `ln ln mu` (`bias/N = 13` at `1e-3`), which is a log-like term the detector cannot see because its `L` is `1e-4` while the intercept moves by `2.3e-3`.

(4) The integrator: geometry, Jacobian, wrap, share and `rmin` are right as read (finding 2). The faults are the tolerance scaling (finding 1) and the absence of an exact test at small mu (finding 2). QG0 at k = 0..3 plus QG1 would not catch an error that appears only at small mu, in particular one proportional to `ln(1/mu)`.

(5) QG1's S1/S2 pair can both miss the same feature (same tiling and minimum depth). Third check: QG0b of finding 2.

(6) Outcome gaps: finding 7.

## D. Freeze

Not as is. Two blocking findings: the tolerance is applied to the wrong quantity (finding 1), and the new integrator has no exact check at the small regulators where it is used (finding 2). The rest is wording and the honesty of N and the kind label.