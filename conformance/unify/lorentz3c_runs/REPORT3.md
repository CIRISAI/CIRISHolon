# Round 3 review of LORENTZ3C_STAKE.md (draft 3)

Same rules (no integral, off staked points). Numbers below from seen points, 1Q's table, algebra on the stated regulators.

## Round 2 items: taken?
A (noise vs QR floor): taken (T = 2e-6, T2 = 1e-5, `26 e` in the rule, CG4 1.2e-5 = T + T2). D (CG8): taken, bar `8e-6 + 1.5 mu^2`; Z4 now uses its own alike bar. B (K, L_res argument, |c4| check): K and the argument taken; the |c4| check is not decidable (finding 1). C (neither-nor): taken, "not read" lands in Z1. E, F (CP1 off-axis sphere in CG6; CP1b pinned), G (CG1v), H (CG3 centres at `pi/3 +- 0.8 m`), I (S6 bar), J (plants and alike against 2e-4), section 6: taken. Only the NOTE on the gap-pi-node check of the aliasing sentence stays untaken (CG9 checks the photon's soft points instead).

## Findings

### 1. BLOCKING (small fix). The |c4| run-time check cannot decide |c4| > 35; it will return "not read" or pass on noise.
Text: "a five-term solve `{1, mu, mu ln mu, mu^2, mu^2 ln mu}` on k = 5..9 is printed for every axis, and if |c_4| > 35 on an axis the floor is not established and the arm is not read."
Exact five-point solve on k5..9: absolute row sum for `c_4` is `1.77e7`. An `x_j` error of `2T = 4e-6` (the tolerance the stake claims) moves `c_4` by up to `71`; even at an error of 1e-6 it is 18. The decision threshold 35 is inside the noise: the check can fail an arm whose c_4 is small (Z1 on noise) or pass one whose c_4 is large. (Row sums: c_1 5.1e5, c_2 6.9e4, c_3 6.4e7, c_0 25.)
Decidable replacement, already inside the rule: a hidden logarithm is undetected iff it lies under the threshold the rule applies, `r = 1e-4 + |L_j(Wa) - L_j(Wb)| + 26 e`; the c_4 curve is what puts `|L_a - L_b| = 2.6e-5 |c_4|` there (per unit c_4: `L_a = -3.65e-5`, `L_b = -1.10e-5`). So define the resolution from the run:
"`L_res,j = max(1e-3, r_j)`", with `r_j` the running threshold of that axis; `N_x` uses `|K| max(|L_j(Wb)|, L_res,j)`. If `r_j > 1e-3` the floor widens by itself; no c_4 is estimated. (`|L_a - L_b|` has worst-case noise `2.1e-4`, comparable to 1e-3/5: acceptable.) Drop "if |c_4| > 35 ... the arm is not read" and keep the five-term solve only as a printed report.

### 2. Alike bar 2e-4: sound. (checked, no change)
Noise: `15 x 2T = 6e-5` per `x_j(Wb)` (`A` is common to the three axes and cancels in differences, so the real figure is smaller). Residual terms in the Wb intercept (four-term form contains `mu^2`): `c mu^2` leaves exactly 0 (`2e-21` per unit); `mu^2 ln mu` leaves `-5.6e-7` per unit (Wa `-2.3e-6`); `mu^3` `-2.9e-9`. The seen axis spreads are not "0.6 to 0.8 mu^2": `spread / (mu^2 |ln mu|)` is `0.1561` at k=3 (3.6e-4) and `0.1564` at k=5 (3.1e-5): the spread is `0.156 mu^2 |ln mu|`. So leakage into an axis difference is `0.156 * 5.6e-7 = 9e-8`; with c = 20, `1.1e-5`. 2e-4 has margin 1.7x over the full worst-case noise `2 x 6e-5`; fine.

### 3. CG8's bar against the seen spreads. (NOTE, no change needed)
Bar `8e-6 + 1.5 mu^2` (4T + 1.5 mu^2) against `0.156 mu^2 |ln mu|`: k=5 bar `6.6e-5`, seen `3.1e-5`; k=6 `2.3e-5` vs predicted `8.9e-6`; k=7 `1.2e-5` vs seen `3e-6`; k=9 `8.2e-6` vs predicted `2e-7`. Passes the seen data with 2x or more; at k >= 7 the bar is the noise term, as intended. It also covers arm K's seen spreads (9e-6 at k=5; 1e-4 at k=3, outside the run). Optional: state the fit `0.156 mu^2 |ln mu|` as the derivation (it is the sharper, two-point-consistent form), and apply CG8 to arm V as well (cyclic-invariant cell).

### 4. S1 after the noise fix: margin adequate. (checked)
Seen-point estimates `L(Wb) = -0.04000` (remainder fit) and `-0.03977` (five-parameter), offset from `-0.04021` `2.1e-4` to `4.3e-4`; noise `1.04e-4` (worst, at tolerance) or `26 e`. Margin to the 1e-3 bar `4.6e-4` to `6.9e-4`: not thin. CP1 (offset 0, six points) and CP1b (`8.015e-3`, `1.1419e-2`, the same bar) fine; CP1b's `L_0 = 6.69e-4` unstaked and honest.

### 5. S4 at N: a symmetry reason exists; use the alike bar and add a gate. (SHOULD, not blocking: S4 does not change the outcome)
`lorentz3.rs` carries LORENTZ3's G8 (`reversal_covariance_*`): `I_Rv(Z; -p, -l) = [ I_P(Z; p, l) ]` conjugated by transposition (or its adjoint), a pointwise identity of the integrand (with `Rv(k) = P(-k)^{-1}`, G7). Under it the reversed beat's `A`, `B_j` (even and odd parts in `p` swap consistently) equal the forward ones when the region is invariant under `l -> -l`, and the cube is (the cell is not, which is why S4 is staked on the cube). Photon W for each list is a function of `s(l)`; `s_rev(-l) = s_fwd(l)` follows from `Rv(k) = P(-k)^{-1}` and the trace being real, so the identity should hold with W; but the existing residual functions use the frame-clock photon (`rho`), not W. So: S4's agreement bar is the alike bar `2e-4` (value difference of two readings that are the same integral), not N, and add "CG7b: the G8 residual under photon W (each list its own W) `<= 1e-12` at 20 fixed `(z, p, l)`". If CG7b fails, S4 at N is the honest bar and the failure is itself a finding.

### 6. S6 and S7. (NOTE)
S6 as derived is met on the seen numbers by the widening alone: `|X_K/3 - D_C| = 4e-4 < N_C = 2.84e-3` whatever the four values' spread. It is a pre-registered record, not a test; say "expected met; it separates only if X/3 moves by more than 2.8e-3". S7 as blind measurement with no stake: fine. S7's `0.4 pi` cube has its faces 0.076 from the off-axis photon peaks (integrable, unregulated by mu): the lane must refine there; CG3's functions do not have that peak. Optional: add `1/d` centred at `a s` on a cube of half-width `0.4 pi`.

### 7. CG9, CG6, CG3, CG1v. (checked)
CG9: from nodes_probe `w_B(2 k_n)` is `<= 5.2e-8` at all 36 beat nodes: bar 1e-6 satisfiable. "each list used" must include rev and control (36 nodes assumed; the count is not fixed by the stake; say "all nodes of the list"). The second clause is true by `w_B ~ 3 c |l|` near 0 (>=0.15 at 0.05) and no other soft point in the cube. CG6: eight corners with the sphere clipped to the zone, four off-axis points: executable, closes the (-,-,-) gap. CG3: centres `pi/3 +- 0.8 m` are the staked node positions; regulators k = 0,5,9 only (6, 7, 8 of the run are not tested): optional to run all of k = 5..9. CG1v: fine.

### 8. Plants. (NOTE)
CP3/CP4 at 2e-4: the right yardstick (the instrument's noise). The stake does not know the contact term's effect on `delta` (it enters `A` and `B_j`); if halving it moves `x` by less than 2e-4 the plant "does not return" and the result is Z1 for the wrong reason. If the LORENTZ-3 P1 record gives the dropped-contact shift, cite it; otherwise leave, the risk is small and conservative.

### 9. Outcomes. (checked)
States per axis: runs / settles / not read. Arm: settles (3 settles), runs (any axis runs), not read (any axis neither; or the |x(Wb) - x(Wa)| proviso). Precedence Z1 (gate fail, plant fail, arm K or V not read) > Z3 (an axis runs) > Z4 > Z2 is exhaustive and exclusive: each pair of (K, V) states lands in exactly one (not read anywhere -> Z1; else any run -> Z3; else both settle -> alike or not). One cost: a K axis not read with V running is Z1 and hides the V logarithm; the stake could say the Z3 sphere measurement is made anyway for the arm that runs. S-items report only. S1 is inside Z1 as a gate. No gap found.

### 10. Section 6. (checked)
Carries the resolution (`1e-3`, 6.7e-4 below it), symmetry-as-check, gauge, post-hoc choice of W, four per cent. Nothing over- or under-claimed that bears on an outcome. (Optional: "down to mu = 3.9e-4" is the run's reach; fine.)

## Verdict
**Fix finding 1 (a three-line change: the resolution comes from the rule's own threshold, not a c_4 estimate), then proceed.** Everything else is optional: 3 (derive CG8 from `0.156 mu^2 |ln mu|`, add arm V), 5 (S4 at the alike bar plus CG7b), 6 (label S6 a record; one more peak in CG3), 7 (list "all nodes", CG3 at k = 6..8), 8 (cite P1's contact shift), 9 (do the Z3 sphere measurement even under Z1). No re-review needed for finding 1 if replaced exactly as written; a glance at the new paragraph suffices.
