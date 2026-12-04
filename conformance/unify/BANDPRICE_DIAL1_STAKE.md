# BANDPRICE-DIAL-1 stake: the band price under a one-direction drive, uniform (arm H), electron only (arm E) and windowed (arm W)

FROZEN 2026-12-03, committed alone, before any code for it exists and before anything is run at a staked point. Two adversarial
review rounds are banked in `bandprice_dial1_prefreeze/` (`REVIEW_1.md`, `REVIEW_2.md`); the second round's one blocker (the
driven axis's local constant) and its fixes are answered in this text, and arm W was added after it. The reviews' pointwise
checks (map `1.4e-15`, shell monopole to 8 digits) are the reviewer's own and off this stake's runs.

**What arm W is, and what it is not.** Arm W's window is in momentum: it drives the slow modes along one direction and leaves the
fast ones alone. It answers whether a drive confined to long wavelengths is amplified, and over which scales. A drive that is
smooth in space over a length `L` is a different object: to a mode much shorter than `L` it is the uniform drive of arm H at
every momentum. The drive with a profile in position is its own campaign and is not staked here.

Records (when run): `conformance/unify/bandprice_dial1_runs/`. Used by reference: `LORENTZ3C_STAKE.md`, amendments 1 to 4, `LORENTZ3C_ROUTE_R.md`, `geometry/RESIDUE1..3.md`, `NODES.md`, `REGION.md`; `conformance/omega/DIAL1..3_STAKE.md`, `COLOUR1_STAKE.md`.
This is a model; it says nothing about any specimen.
Marks: DERIVED (algebra from the code or records), EXPECTED, CONJECTURE, UNKNOWN. `[closes X]` tags name the review item the line answers.

## 0. The question and the drive

Route R gives the band price `X_F = 0.0205132` per unit coupling, equal on the three axes to `6e-9`, with no regulator in it.
**Question: with the beat carrying a drive of strength `eps` on one axis, what do the per-axis prices do, to first order? Central staked hypothesis: the price of the DRIVEN axis acquires a logarithm of the exclusion radius with the coefficient below, and the two undriven axes do not.**

**The drive, and how it differs from DIAL's [closes F8].**
- Main arm H: `alpha -> (1 + eps) alpha` on every sub-step of axis `a`, in all three frames, for the electron AND the photon (the photon band and vertices are read from the same list).
- DIAL's own drive multiplies `g = 1 - cos(c k_a)`, a quantity quadratic in the momentum at long wavelength. So `eps_DIAL ~ (1 + eps)^2 - 1 = 2 eps + eps^2` at long wavelength; strengths here are quoted in `eps` of the hop weight. The relation `eps_DIAL = (1 + eps)^2 - 1 = 2 eps + eps^2` holds at LONG WAVELENGTH only: `dial3.rs:26` multiplies `g = 1 - cos(c k)` by `1 + eps_DIAL` at every `k`, while the walk gives `(1 - cos((1+eps) c k))/(1 - cos(c k)) = (1+eps)^2 [1 - (c k)^2 ((1+eps)^2 - 1)/12 + O((ck)^4)]`. So the hop-weight drive is DIAL's only as `k -> 0`; at first order `eps_DIAL(k) = 2 eps [1 - (c k)^2/12 + ...]`, a relative correction `(ck)^2/12` (`0.33` at `ck = 2`, `0.82` at `ck = pi`). The column below is the long-wavelength value. [closes R2-F8] `eps = +0.01, -0.01, +0.02, -0.02, +0.03, -0.03` is `eps_DIAL = +0.0201, -0.0199, +0.0404, -0.0396, +0.0609, -0.0591`. [closes ruling DIAL-units]
- DIAL has no photon. Driving the photon's list as well as the electron's is this campaign's decision, not DIAL's.
- The two choices answer different questions, so both are run. **Arm H**: a medium that acts on light as well as on matter. **Arm E**: the electron's list driven, the walk, the vertices, the contact term and the electron band from the driven list, and ONLY the photon's band `w_B(l)` (`photon_w_band`) from the undriven list: a medium that acts on matter only (section 9). The vertices cannot come from the undriven list: the photon couples through the electron's links, and the Ward identity needs each vertex to be the difference quotient of the walk in use. [closes R2-arm-E] Arm H carries the stakes; arm E is run and reported.

## 1. Paper results (before the run)

**M, the map. DERIVED (algebra; confirmed pointwise by the reviewer, `1.4e-15` over 36 comparisons).** `step`, `sub_terms`, `contact_w` and `photon_w_band` depend on a sub-step only through `alpha p_a` and, in vertices and seagulls, one extra factor `alpha` per vertex. With `D = diag(1 + eps)` on axis `a` and one elsewhere, `w_phi = 1`, `w_b = (1 + eps delta_ab)^2`:

    Sigma_{list_eps}(z, p; l) = Sigma_phi(z, Dp; Dl) + sum_b w_b Sigma_b(z, Dp; Dl)

on the undriven list (`Sigma_phi`, `Sigma_b` the scalar-vertex and axis-`b` terms of `loop_impl_w` and of `contact_w`). Consequences, DERIVED:
1. `F_eps = D^-1 F_0`; `vol(F_eps) = 4.959683181 / (1 + eps)`.
2. The 36 nodes and the six boundary points move with it. Along the driven axis the fold is at `(pi/3)/(1 + eps)` exactly (`U(l e_a) = exp(-3 i l sigma_a)`, `s = cos(3 l/2)`; the `1.04735` of the cell report was a grid value) [closes B-2]. The boundary resonances stay on the fold and stay degree -2.
3. The cones match in the driven direction; what changes is one polarisation's weight.
4. The measure is `d^3 l = d^3 l' / det D`, `det D = 1 + eps`.
5. The speed readout: `v_a = 3 (1 + eps) p_a`; the evaluator's constant `3` is wrong on the driven axis.

**L, the logarithm. DERIVED from RESIDUE2 1a and RESIDUE3 2; confirmed pointwise by the reviewer (`r^3<g_a>` at `r = 1e-4` equals the prediction to 7 digits at `eps = +-0.02, 0.03`).** With the evaluator's own signs, `g_j = A + B_j`, `r^3<A> = -1/4`, `r^3<B_j> = +1/4` (`B_j` is `-out_Bj`) [closes F10]. By polarisation (`sigma_b (n.sigma) sigma_b = 2 n_b sigma_b - n.sigma`):

| pieces of `g_j` | `phi` | axis `j` | each other axis |
|---|---|---|---|
| `r^3<.>` at `r -> 0` | `+1/4` | `-1/4` | `0` |

(`A` pieces: `+1/8`, `-1/8`, `-1/8`; `B_j` pieces: `+1/8`, `-1/8` on `j` and `+1/8` otherwise: reviewer's `polmono.py`.) The undriven sum is zero. Reweighting and `<h(D omega)> = <h>/det D` for degree -3 `h` give, with `s = eps (2 + eps)`:

    m_j(eps) := lim r^3 <g_j>_sphere = -s / (4 (1 + eps))  for j = a ;   0  for j != a
    lambda(eps) = s / (8 pi^2 (1 + eps)) ,   X_a(eps; rho) = Q_a + lambda ln(1/rho) ,   lambda = 0.0253303 eps at first order

On the driven axis the regulated price does not exist as `mu -> 0`; route R as written, with `RMIN = 1e-6`, reads `0.35 eps` of logarithm [closes N8, F5b].
In the records' terms: `2 eps` (the polarisation weight change) times the logarithm of `A` alone (RESIDUE3 section 2). The origin's constant drops out of the undriven slopes at first order (`(1 + s/2)/(1 + eps) = 1 + O(eps^2)`).
The uniform drive (all three axes), DERIVED: `det D = (1+eps)^3`, `A` factor `1 + 3s/2`, `B` factor `1 + s/2`, so `m_j = -s / (4 (1 + eps)^3)` on every `j` [closes B-3].

| `eps` | `eps_DIAL` (long wavelength) | `m_a` | `lambda` | `lambda ln 10` (one decade) | `P7: m_j (uniform)` |
|---|---|---|---|---|---|
| `+0.01` | `+0.0201` | `-0.00497525` | `+2.5205e-4` | `+5.80e-4` | `-0.0048772` |
| `-0.01` | `-0.0199` | `+0.00502525` | `-2.5458e-4` | `-5.86e-4` | `+0.0051273` |
| `+0.02` | `+0.0404` | `-0.00990196` | `+5.0164e-4` | `+1.155e-3` | `-0.0095175` |
| `-0.02` | `-0.0396` | `+0.01010204` | `-5.1178e-4` | `-1.178e-3` | `+0.0105186` |
| `+0.03` | `+0.0609` | `-0.01478155` | `+7.4884e-4` | `+1.724e-3` | `-0.0139330` |
| `-0.03` | `-0.0591` | `+0.01523196` | `-7.7166e-4` | `-1.777e-3` | `+0.0161887` |

(`P7` entries at `+-0.02` are the reviewer's measured values; the others are the formula, arithmetic only.)

**Which cut. DERIVED [closes F1].** The local forms, and the constant `2/3` on the readout circle, are functions of `Dl`: the matching exclusion is a sphere in `Dl`. The evaluator cuts a sphere in `l` (shells about `0`). They differ at first order by the exclusion-shape term, `Sh`, from the undriven quadrupole `c_j = (1/4)(1 - 3 Omega_j^2)/r^3`: `X^(l) - X^(Dl) = Sh_ja eps`, `Sh_aa = -1/(30 pi^2) = -0.003377`, `Sh_ja = +1/(60 pi^2) = +0.001689` (`j != a`): ratio `-2 : +1 : +1`, sum zero. **This campaign states the evaluator's cut (sphere in `l`) and removes the term in closed form:** `X~_j := X_j^(l) - Sh_ja eps` is the quantity staked; `S_ja` is the slope of the evaluator's number, `S~_ja = S_ja - Sh_ja` the slope of `X~`. Both are reported; the shape mode (section 9) is run at `eps = +-0.03` as a cross-check (its effect, `1.0e-4` and `5.1e-5`, is at the resolution and is reported, not staked). The `eps^2` term is even and drops out of odd parts.

**The slope by decomposition. DERIVED structure; `Y_ja` UNKNOWN.** For `j != a`: `S~_ja = -X_j + 2 Y_ja`, `Y_ja = -(2 pi)^-3 PV int_F g_j^(pol a) d^3 l - C_loc/(16 pi^2)`, with the Jacobian `-X_j = -0.0205132`, and `C_loc = 1/3` (transverse polarisation, on the circle). Route P (section 4) measures `Y_ja` at `eps = 0`.

**The remainder, how it is defined [closes ruling 1].**
- Undriven axes (`j != a`): `X~_j(eps)`, regulator-free, with the constant `[1/(24 pi^2)] [1 + eps^2/(2(1+eps))]` (EXPECTED; the correction is `1.9e-6` at `0.03`, in the even part).
- Driven axis: `Q^_a(eps) := -(2 pi)^-3 [ PV_rho + I_loc(eps; Rc = rho) ]`, in lattice units (`mu = 1`), `rho -> 0`, the PV over the sphere in `Dl` (the evaluator's number less `Sh_aa eps`) and `I_loc` the local ball integral over `|Dl| < rho`, closed form (DERIVED from RESIDUE3 section 2 with the polarisation shares of section 1): with `I_A = -pi ln(6 Rc/kappa)`, `I_B = pi ln(6 Rc/sqrt(xi^2 + 9 P^2)) + pi/3`, `kappa = 3`, `xi = 1.8`,
      `I_loc(eps; Rc) = (1/(1+eps)) [ (I_A + I_B) + (s/2)(I_A - I_B) ] ,  s = eps(2+eps)`   (readout axis = driven axis, `P = 0.8 (1+eps)`; option (b): `P = 0.8`),
  and for an undriven readout `I_loc = (1+eps)^-1 (1 + s/2)(I_A + I_B)` with `P = 0.8` (gated by G-MAP and G-POL; its first-order part is zero). The regulated price is `delta_a(mu) = Q^_a + lambda ln(1/mu) + O(mu ln mu)`; `Q^_a` has no `rho` in it. It is valid only if G-LOC passes; if G-LOC fails `Q^_a` is not read. Staked readout point (a), reported (b).
- **C, restored (CONJECTURE), conditional on G-LOC.** The three slopes `S~_aa = dQ^_a/d eps` (odd part) and `S~_ba`, `S~_ca` (undriven, `X~`) are in the ratio `-2 : +1 : +1`: `|S~_ba - S~_ca| <= 2 sigma_S` and `|S~_aa + S~_ba + S~_ca| <= 3 sigma_S` at `eps = 0.03`. C_u (S5) is its undriven half and is read without G-LOC. [closes ruling G-LOC]

**Does the uniform drive leave `X` alone? DERIVED: no.** (`phi` and the spatial vertices are reweighted unequally and the measure carries `(1+eps)^-3`.) The axis mean is not protected by DIAL's sum rule "three shares add to one".
**Shift lemma.** What survives exactly: `pi` carries `list_eps^(a)` to the shifted list with the drive on `a+1` (gate G-CYC). The step shifted to unshifted needs `pi`-invariance of list and region; neither holds. Whether the slopes are permuted on `beat_list` is S6.

## 2. Carrier

- List `beat_list()`, `drive_axis(list, a, eps)`; `a = 0` for the full set; `a = 1, 2` at `eps = +-0.02, +-0.03` for the shell readings and S6.
- Strengths: slopes staked at `+-0.02, +-0.03`; `+-0.01` is read for S1 and S2 (signal `>= 1e3` times the floor) and reported for slopes, because the undriven slope signal there, `2 S eps = 4.1e-4` with `|S| >= 0.0205`, is `4.7 sigma_S`, under five [closes ruling 3]. The upper limit: `(pi/3)/(1+eps) >= R_IN = 1.0`, `eps <= 0.0472`; `+0.03` leaves `0.0167` (`R_IN = 0.95` would allow `0.102`) [closes B-2].
- Levels 3 and 4 of route R at every strength, and level 2 at `eps = 0` and `+-0.03`. **Resolution:** the recorded `e_R = 4.4e-5` (level 2 to 3) is an upper bound for a level-3 value, kept here as the provisional `e_R`; a level-3 to 4 difference at `eps = 0` and `+-0.03` is owed before the freeze, and every bar below that is a multiple of `e_R` is recomputed from the smaller of the two with the multiple unchanged. The within-level axis agreement `6e-9` is the resolution for statements the code makes exactly (G-CYC and the shell/pointwise gates) [closes ruling 3, N5]. **The frozen number:** the `e_R` written in the freeze commit, which is `4.4e-5` if no level 3 to 4 run exists then, and otherwise the level 3 to 4 difference at `eps = 0` (not less than `6e-9`, the within-level agreement); nothing is changed after the freeze. [closes R2-e_R] `e_R` is fixed, not floating: a measured level difference larger than the fixed `e_R` by a factor `3` fires B1, otherwise it is reported.
- Exclusion radii for the driven axis: `rho = 1e-4, 1e-5, 1e-6` (`RMIN` a parameter, tag `r < 7.39 RMIN`).
- Shell monopoles `m_j(eps; r)`, `r = 1e-3, 1e-4`, all three `j`, on the live rule's directions (the cube-group-invariant six-pyramid `gen_points`; `sphere_rule` serves only the dead patch rule) [closes F3].
- Readout point: the evaluator's `p = 0.8 mu` (physical); reported also `p_a = 0.8 mu/(1+eps)` on the driven axis (NOTES section 4).

## 3. Gates (before any staked reading)

- **G0.** `eps = 0` through the new code reproduces level 3 (`0.0205132497, 0.0205132448, 0.0205132440`) and level 2 (`0.0204695950, 0.0204696000, 0.0204695958`) to `1e-10` (print rounding `5e-11`, thread order `1e-12`); `selfcheck` reproduces `route_r/routeR_L3.txt` lines 2 to 11 to their printed digits.
- **G-MAP.** 100 fixed points (the `rg1` LCG), `eps = +-0.03`, each axis, `z in {1, e^{-3 mu}}`, `p` on each axis: `|Sigma_list_eps - [Sigma_phi + sum_b w_b Sigma_b](Dp, Dl)| <= 1e-12 max(1, |Sigma|)`; the weights left at 1 must fail by `>= 1e-2` (the reviewer's `2.8e-2 .. 1.3e-1`).
- **G-POL.** `Sigma_phi + sum_b Sigma_b` equals the undriven `sigma_total_band` to `1e-12`; the shell monopoles of the undriven pieces at `r = 1e-4`: `phi +1/4`, axis `j` `-1/4`, other axes `0`, to `max(5 nu_0, 5e-8)`.
- **G-FLOOR.** At `eps = +-0.03`, `r = 1e-4`, the undriven-axis `|m_b|` from the live rule's directions is `<= 5e-8` (the genuine degree -2 monopole at `r = 1e-3` is `6.5e-8`, at `1e-4` about `2e-9`). Where the rule's truncation at `eps != 0` exceeds this, the floor of S1 (ii) is raised to the measured value, stated before the freeze [closes F3].
- **G-VOL.** `vol(F_eps) = 4.959683181/(1+eps)` to `1e-8` (ten times the print's rounding and the `1e-9` level spread); `fold_radius` along the driven axis `= (pi/3)/(1+eps)` to `1e-12` (`1.016696652` at `+0.03`), along an undriven axis `pi/3` to `1e-12`; gate 0 of `test` passes. Run at BOTH signs of `eps` [closes B-2, F6, F5c].
- **G-SPEED.** The evaluator's divisor equals the analytic `sum alpha` over the axis, `3 (1 + eps delta_ja)`, to `1e-14` (a finite-difference derivative gives only `1e-10`) [closes N1].
- **G-DERIV.** At `eps = 0` as G0. At `eps = +-0.03`, the same ten points (seed `0x5e1f`): `relA(h, h/2) <= 1.2e-7`, `relA(central, one-sided) <= 8e-8`, `relB(h, h/2) <= 4.2e-5`: three times the largest recorded values `3.7e-8`, `2.4e-8`, `1.4e-5` [closes B-1]. At ten points on `|l| = 1e-4` and `1e-5` the same quantities are reported.
- **G-CYC.** `X_{j+1}[shifted list, drive a+1] = X_j[beat_list, drive a]`, `eps = +-0.02`, level 3, for the three undriven slots and for the driven axis at common `rho`, to `1e-7` (about `16` times the recorded `6e-9`; the rule is cyclically invariant, so the achievable agreement is the within-level one) [closes F5a].
- **G-EVEN.** `E(e) = X(e) + X(-e) - 2 X(0)`, `O(e) = X(e) - X(-e)`, `j != a`, pair `(0.01, 0.02)`: `|E(0.02) - 4 E(0.01)| <= 20 e_R`, `|O(0.02) - 2 O(0.01)| <= 6 e_R` (counted prices: `4 + 16`, `2 + 4`). It is S7. By physics it cannot fail at these sizes (it needs a cubic coefficient above `22`), so a failure is more likely a fault, but it is read as B3's S7 line, not B1 [closes N3].
- **G-LOC (the driven axis's local constant) [closes R2-G-LOC].** All numbers in this item are RAW units (`Int gd d^3 l`); `X` units are raw times `(2 pi)^-3 = 4.03e-3`. The exact regulated integrand `g = A - B_j` (`ladder` definitions: `Z = e^{-3mu}`, `Z_B = e^{-1.8mu}`, `p = 0.8 mu e_j`), `j = a` and one undriven `j`, over the ellipsoid `|Dl| < R = 0.002`, `mu = 1.25e-6, 2.5e-6, 5e-6`, `eps = +-0.02, +-0.03`, against `I_loc^+(eps; R/mu) = I_loc + J s c_j` for the driven readout (`I_loc` of section 1; `c_j` the calibration below), `I_loc` unchanged for the undriven readout. Pass: all sixteen readings within the bar.
  - *What the review found, and what I found.* At `eps = +0.045`, `-0.015`, `mu = 3e-6`, `R = 0.002` the driven ball exceeds the closed `I_loc` by `+7.0e-4`, `-2.9e-4` (about `+0.016 eps`, the same for `a = 0, 1`). By pieces, at `eps = 0` (`mu = 3e-6`; the scalar-vertex piece and the readout-axis piece, `-(1/2)(I_A - I_B)` and `+(1/2)(I_A - I_B)` in the closed form): the readout-axis piece is `+3.4e-3` (rule `10 x 20 x 6`), `+3.75e-3` (`14 x 28 x 8`), `+3.90e-3` (`20 x 40 x 8`) above the closed form, and the scalar piece is `-` the same to `1e-6`. With `R` at `0.001, 0.002, 0.004`: `3.31, 3.40, 3.54e-3` (rule `10 x 20 x 6`); with `mu` at `1.5e-6, 3e-6, 6e-6`: `3.24, 3.40, 3.35e-3`; with the readout at `0.8 x 1.045`: `3.35e-3`. So the offset is NOT a remainder that falls with `R`, does not scale with `mu`, and does not depend on the readout point: it is a constant, `c_j = +4.0e-3 +- 0.2e-3` (the last two rules), in the closed forms of the scalar and readout-axis pieces (relative `1.7e-4` of each, about `0.4 %` of `pi/3`). It cancels in their sum, which is why the undriven total (`pi/3` to `6e-5`) and the transverse pieces (`pi/6` each, to the rule's accuracy) show nothing. Reweighting gives an extra `J s c_j = 0.0085 eps` in the driven ball. That is half of the review's `0.016 eps`; I did not find the other half (it is below the bar and the gate does not need it, but it is not explained).
  - *The fix.* `c_j` is measured, not assumed: owed mode `calib` runs the readout-axis piece of the polarisation-resolved ball at `eps = 0`, `R = 0.002`, `mu` as above, with the two finest angular rules, and `I_loc^+ = I_loc + J s c_j`. `c_j` is the finest rule's value, its uncertainty `u_c` the difference of the two finest.
  - *The bar, derived.* An error `delta` (raw) in `I_loc` moves the odd slope `S~_aa` by `(2 pi)^-3 delta / eps`. Require that to be at most `0.1 sigma_S`, with `sigma_S eps = e_R`: `delta <= 0.1 e_R (2 pi)^3 = 1.1e-3` raw (`e_R = 4.4e-5`), the same at every strength; it scales with the frozen `e_R`. Bar `= 0.1 e_R (2 pi)^3 + J s u_c` (today `1.1e-3 + 0.06 x 1.5e-4`). The old `6e-4` (from `3.7e-4`, a figure in `2/pi` units, `5.8e-4` raw) is withdrawn.
  - *What it does not test.* The transverse (undriven) constant: its first-order effect is zero and its `eps^2` term (`1.9e-6` in `X`) is below this gate. It is gated by G-MAP and G-POL, not by G-LOC. If `e_R` is frozen at a value below `1e-5` the bar falls below the residual `r` after the correction and G-LOC then needs `c_j` re-measured with a finer rule before the freeze.
  - **A failure does not fire B1: it removes `Q^_a` and C (restored) from the reading.**
- **G-PRP.** Route P, the undriven polarisation-resolved PV integrals at the same `rho`: the four pieces sum to the undriven PV integral to `e_R`; the transverse constant is `1/3` per polarisation on the circle, and the `phi` and axis-`j` constants are not separated (their sum with the two transverse ones is `2/3`) [closes F7].

## 4. Plants (each named to the gate or stake that must catch it)

| plant | what it is | caught by |
|---|---|---|
| P1 | drive on the electron only, labelled as arm H | G-MAP; S1 |
| P2 | readout divisor left at `3` on the driven axis | G-SPEED; S1 (`m_a` moves by `eps r^3<B_a> = eps/4`: measured `-0.005099` against `-0.009902` at `+0.02`) |
| P3 | the drive on the double steps only | G-MAP, G-VOL |
| P4 | region built for `+eps`, integrand for `-eps` (run at both signs) | G-VOL |
| P5 | contact term built from the undriven `alpha` | G-MAP |
| P6 | a single-radius read of `X_a` at `rho = 1e-6` reported as the price | S2: the ladder moves `lambda ln 10 = 5.8e-4 .. 1.7e-3` per decade, and the printed dropped-core line is `~ -0.04` in the PV integral against `-8e-7` at `eps = 0` [closes F5b] |
| P7 | the drive on all three axes alike | S1-type reading: `m_j = -s/(4(1+eps)^3)` on all three `j` (table); the axis-`a`-only closed form must fail by `~4 %` [closes B-3] |
| P8 | the shifted list driven on `a` instead of `a+1` | G-CYC [closes F5d] |
| P9 | derivative steps `hz`, `hp` multiplied by `10` | G-DERIV |
| P10 | `w_phi = 0.99` in the polarisation sum | G-PRP (sum) and G-POL |

| P11 | the closed form's readout `P = 0.8` in every term (the shift of the readout point ignored) | G-LOC: moves `I_loc` by `J (1 - s/2)(pi/2) ln[(xi^2 + 9 P'^2)/9]`, `+0.0565` at `+0.03`, `-0.0643` at `-0.03` (50 times the bar) |
| P11b | `P = 0.8` only in the weighted term `(s/2)(I_A - I_B)` | G-LOC: moves `I_loc` by `-1.78e-3` at `+0.03`, `-1.85e-3` at `-0.03`; against the residual `+5.5e-4 sign(eps)`, the readings differ from the closed form by `2.3e-3` and `1.3e-3` (`2.1` and `1.2` times the bar); with the correction `c_j` the residual is `~2.5e-4` and the catches are `2.0` and `1.4` times. A marginal catch at `-0.03`; stated, not improved |
| P12 | the driven polarisation weight `1 + eps` in place of `(1+eps)^2` | G-LOC (`~0.25` raw at `0.02`) and G-MAP |
| P13 | the constant `pi/3` of `I_B` dropped from `I_loc` | G-LOC (`(s/2)(pi/3) = 0.01`, 9 times the bar at `0.02`) |

P1 to P6, P8 to P10 are instrument faults (B1); a plant P11 to P13 not caught means G-LOC is not valid and is B1. P7 is a control that must show the uniform formula.

## 5. Staked (arm H)

**S1, the logarithm is where L says (central; DERIVED).** For `a = 0` at the six strengths, and `a = 1, 2` at `+-0.02`: at `r = 1e-4`
(i) `|m_a - pred| <= max(1e-4 |pred|, 5e-8)` with `pred = -eps(2+eps)/(4(1+eps))` (table) [closes N6];
(ii) both undriven `|m_b| <= max(5 nu_0, 5e-8)` [closes F3].
`r = 1e-3` is reported, with the `r`-dependence (`6e-8` observed).
**S2, the price carries it (central).** For `a = 0`: `[X_a(eps; 1e-5) - X_a(eps; 1e-6)] - [same at eps = 0]` equals `lambda(eps) ln 10` within `max(1e-7, 3 |step at eps = 0|)`, and likewise for `(1e-4, 1e-5)`; the first-order form `eps/(4 pi^2)` differs from `lambda` by `5e-5` at `0.03`, so the bar tests the exact form. `X_b, X_c` between the radii differ by at most `max(1e-7, 3 |step at eps = 0|)`. (The bar replaces `2 e_R`: the ladder is an inner-ball radial sum whose rule error is `~1e-9`, N2.)
**S3 (reported).** The shape mode at `+-0.03`: `X^(l) - X^(Dl)` against `Sh eps` (`1.0e-4`, `5.1e-5`).
**S4, route P against route D (blind on both sides).** For `j != a`: `S~^D = So(0.03)`, `So(e) = [X~(e) - X~(-e)]/(2e)` (truncation `~2e-5` added), against `S~^P = -X_j + 2 Y_ja`. Bar `sigma_S(0.03) + 2e-5 = 1.6e-3`. If met, `-X_j + 2 Y_ja` is the undriven slope to `1.6e-3`; `Sh` (`1.7e-3`) is resolved only at one `sigma` and is not tested alone [closes F4].
**S5, C_u (CONJECTURE).** `|S~_ba - S~_ca| <= 2 sigma_S`.
**S6, cyclic covariance on `beat_list` (blind).** The six undriven slopes form three permuted pairs within `2 sigma_S`. The three driven-axis slopes are compared at the common `rho = 1e-6` in `l` units with `lambda ln(1/rho)` on both sides; that half is covariant by construction and tests the code, not the hypothesis [closes F2].
**S7, linearity.** G-EVEN's two bars as a stake.
`sigma_S(e) = (e_R(+e) + e_R(-e))/(2e)`: `2.2e-3` at `0.02`, `1.5e-3` at `0.03`, with the provisional `e_R`.

## 6. Branches (the first that applies; exactly one per result) [closes B-4]

- **B1, instrument fault.** G0, G-MAP, G-VOL, G-SPEED, G-DERIV, G-CYC, G-FLOOR (unstated floor) or G-PRP fails; a plant P1 to P6, P8 to P10 is not caught; P7 does not show the uniform formula; or a measured level difference exceeds `3 e_R`. Nothing is read.
- **B2, G-POL fails.** The pieces of the origin are not as section 1 says. Reading: the reported monopoles `m_j(eps; r)` and pieces; no claim about the logarithm; S1 and S2 are not read.
- **B3, the logarithm as derived.** G-POL passes, S1 (i) and (ii) hold, S2 holds. **S7 (G-EVEN) failing lands here:** the logarithm is read, and the slopes, C_u, C (restored) and S4 are reported as "not read: the response is not linear at the staked strengths", with the curve at the six strengths; a nonlinearity above the noise is the reading, not a fault. [closes R2-S7] Reading: with a one-axis drive on beat and photon the band price of the driven axis is not regulator-free: `X_a = Q_a + lambda(eps) ln(1/rho)`, `lambda = eps(2+eps)/(8 pi^2(1+eps)) = 0.0253303 eps`; the two undriven prices are regulator-free. Reported with their own met or not met lines: S4, S5, S6, S7, the slopes, route P, and, if G-LOC passed, `Q^_a` and C (restored); if G-LOC failed, the line says "C not read: G-LOC failed".
- **B4, the monopole holds, the price does not.** G-POL passes, S1 holds, S2 fails: the shell sum and the PV integral disagree. Reading: report both; the integrator's treatment of the core (the dropped-core line, the `RMIN` mesh) is the suspect; no price is read.
- **B5, a logarithm of another shape.** G-POL passes and S1 fails (the driven monopole off its closed form, or an undriven axis runs). Reading: report `m_j(eps; r)` for all `j`, `eps`, `r`, with which undriven axis runs; stake C_u is not read.

## 7. Tolerances and their sources

| quantity | bar | source |
|---|---|---|
| `eps = 0` reproduction | `1e-10` | print rounding `5e-11`, thread order `1e-12` |
| G-MAP | `1e-12` | RG1 (measured `1.4e-15`) |
| G-VOL volume / fold | `1e-8` / `1e-12` | print rounding and level spread; bisection `1e-14` |
| G-SPEED | `1e-14` | CG1v; analytic |
| G-DERIV | `1.2e-7`, `8e-8`, `4.2e-5` | three times the recorded `3.7e-8`, `2.4e-8`, `1.4e-5` |
| G-CYC | `1e-7` | 16 times the recorded within-level `6e-9` |
| S1 | `max(1e-4 pred, 5e-8)`; `max(5 nu_0, 5e-8)` | observed `r`-dependence `6e-8`; the degree -2 monopole at `1e-3` |
| S2 | `max(1e-7, 3 x step at eps = 0)` | rule error `~1e-9` plus the undriven core |
| G-LOC | `0.1 e_R (2 pi)^3 + J s u_c = 1.1e-3` raw | an error of this size in `I_loc` moves `S~_aa` by `0.1 sigma_S` (all in raw units) |
| `e_R` | `4.4e-5`, fixed, provisional | level 2 to 3; replaced by the owed level 3 to 4 value with the multiples kept |
| `sigma_S` | `(e_R + e_R)/(2 eps)` | two prices |
| G-EVEN | `20 e_R`, `6 e_R` | counted prices |

## 8. Code owed (signatures)

`holon-unify`, `lorentz3.rs`:
- `pub fn drive_axis(list: &[Sub], axis: usize, eps: f64) -> Vec<Sub>`
- `pub fn shifted_list(list: &[Sub]) -> Vec<Sub>`
- `pub fn sigma_total_band_pol(list: &[Sub], z: f64, p: [f64;3], l: [f64;3], w: [f64;4], o: &PlantOpts) -> M2` (bit-for-bit `sigma_total_band` at `w = [1;4]`)
- `pub fn sigma_total_band_two(elist: &[Sub], plist: &[Sub], z: f64, p: [f64;3], l: [f64;3], o: &PlantOpts) -> M2`: walk, vertices (`sub_terms`, `w_chain`), contact term and electron band from `elist`; only `photon_w_band` from `plist` (the block count is `elist`'s; both lists have three blocks) (arm E; equals `sigma_total_band` when the lists agree)
- `pub fn speed_axis(list: &[Sub], j: usize) -> f64` (analytic `sum alpha`)

`examples/lorentz3c_formula.rs`: `Ctx.speed: [f64;3]` replacing the `3.0` in `derivative`; `RMIN` a parameter and the core tag `r < 7.39 RMIN` (it was `8e-6`, lines 322 and 491); the boundary-peak test function at `(pi/3)/(1+eps) e_a` (line 523); `centres()` is used only by the dead patch rule and needs no change [closes F9]; `R_IN` an argument; modes `drive <a> <eps> <level> [rmin]`, `shell <a> <eps> <r>`, `map`, `pol`, `ppol`, `shape`, `ball <a> <eps> <j> <R> <mu>` (G-LOC, exact integrand over `|Dl| < R`), `calib <R> <mu>` (the readout-axis piece at `eps = 0`, the weights `(0,1,0,0)`, two finest rules), and `drive_e` (arm E); in the library `pub fn local_constant(eps: f64, driven_readout: bool, rc: f64, readout_p: f64) -> f64` (the closed `I_loc`; `I_loc^+` adds `J s c_j`). On the driven axis the contact constant `1/(24 pi^2)` is NOT applied; `I_loc` replaces it in `Q^_a`.

## 9. Arm E: the electron only (run and reported; not staked)

`elist = drive_axis(beat_list(), a, eps)`, `plist = beat_list()`. No exact map; the first band is the undriven `F_0`. The electron's `U = -1` node moves to `(pi/3)/(1+eps) e_a`, off the fold: interior for `eps > 0` (degree -2, integrable), exterior by `0.031` at `-0.03`; the rule's boundary peaks sit at the undriven centres and will not resolve it, so the resolution gate is the test function `1/|l - c|^2` centred on the displaced node at levels 3 and 4 (`<= 1e-4` relative, the existing gate B). Gates: `drive_e` at `eps = 0` and with `plist = elist` reproduces G0 and arm H; `selfcheck` as G-DERIV. Reported: `m_j(eps; r)` for all `j` (the cones differ, so a logarithm on more than one axis is possible: UNKNOWN), `X_j(eps; rho)` at three radii, the slopes `S_ja`, the same grid. The comparison arm H against arm E is the reading: the difference of the two is what the photon's share of the drive contributes.

## 10. What it decides, and what it does not

On B3: a drive that treats the axes unequally and reaches the photon makes the driven axis's price run, with `2 eps` times the logarithm one polarisation already carries; the undriven axes stay regulator-free. It says nothing about a specimen, and not that DIAL's influence and this one are physically the same: both are a multiplier on the turn of one axis's sub-steps.

## 11. Arm W: the windowed drive (the owner's question: is a slow, large unevenness amplified by the logarithm?)

**Why arm H cannot answer it.** `alpha -> (1+eps) alpha` is uneven at every scale at once. Arm W drives only the long wavelengths and asks which scales the logarithm collects.

**Definition, in the walk's own terms.** Every sub-step on the driven axis `a` has the turn `theta(p) = alpha p (1 + eps w(|p|))` in place of `alpha p`, `p` the momentum along `a` that the sub-step's own matrix `X(p) = exp(-i theta(p) sigma_a)` takes. The window is the C-infinity bump the evaluator already has (`hfun`): `t = clamp((|p| - k_c)/k_c, 0, 1)`, `w = h(1 - t)/(h(1 - t) + h(t))`, `h(x) = e^{-1/x}` for `x > 0`: `w = 1` for `|p| <= k_c`, `0` for `|p| >= 2 k_c`. `theta` is odd, real, `det X = 1`: the walk stays in SU(2), so `vs_of`, `band_l`, `photon_w_band` need no change, and the photon reads the same list (`s(l) = (1/2) Re tr U(l/2)`), so electron and photon carry the same window, evaluated at their own arguments (electron at `k = p - l`, photon at `l/2`: the photon's window edge sits at `|l_a| = 2 k_c .. 4 k_c`, the electron's at `k_c .. 2 k_c`; below `k_c` both are flat). The window is on the argument of the sub-step, per axis: a slab `|p_a| < k_c` in the zone, i.e. slowness ALONG the driven axis. (A window on `|k|` would make a transverse vertex depend on the split of `Delta theta` among components and the photon's polarisations would be path-dependent: not used.)

**Ward identity and the screw.** The walk's vertex is the derivative at the midpoint, `X'(k_a + q_a/2)` times `(2/alpha) sin(alpha q_a/2)`. That equals the difference quotient of the step only for a linear `theta`; for a nonlinear `theta` it breaks the Ward identity by `O(eps w' q)` inside the ramp and is exact inside the flat part. **Nearest construction that keeps it:** the vertex of a sub-step is the exact difference quotient `V_s = [2 sin(Delta theta_s / 2)/q_a] sigma_a exp(-i bar theta_s sigma_a)`, `Delta theta_s = theta(k_a + q_a) - theta(k_a)`, `bar theta_s = (theta(k_a+q_a) + theta(k_a))/2`; the telescoping sum `sum_s q_a V_s = U(k+q) - U(k)` is then exact by `exp(-i t_2 sigma) - exp(-i t_1 sigma) = -2i sin((t_2 - t_1)/2) sigma exp(-i (t_1+t_2) sigma/2)`. In the flat part it equals the evaluator's vertex bit for bit. The two-photon (contact) term needs the matching second difference; its form for a nonlinear `theta` is UNKNOWN here and is owed (it is degree -1 at the origin, so it does not enter the logarithm's region `r < k_c`, where the staked reading is made; the second-order Ward gate below decides it). The screw (cyclic rotation) is broken by any one-axis drive, arm H included; the undriven list's `screw_residual_list` is unchanged and is the only screw gate.

**Gates (pointwise, off the staked eps: `eps = +0.045, -0.015`; three `k_c`).**
- **GW-MAP.** For `|p_a|, |p_a - l_a|, |l_a/2| <= k_c/2` (all arguments inside the flat window) `Sigma_W(z, p; l)` equals arm H's `Sigma` at the same `eps` to `1e-12 max(1, |Sigma|)` (and so, by G-MAP, the polarisation-reweighted undriven `Sigma`). Bar: RG1's. Fails by `~eps` if the window is applied to the photon only or the electron only (plants below).
- **GW-WARD.** `ward_residual_l` on `list_W` with the difference-quotient vertex `<= 1e-12` at 20 fixed `(k, q)` with `k_a` in the ramp `[k_c, 2 k_c]`; the same points with the legacy midpoint vertex must read `>= 1e-9` (it is nonzero; if it is not, the construction is not needed and the gate says so).
- **GW-WARD2 (second order).** The contact term's second-order Ward residual (the two-photon vertex against the difference quotient of the vertex) `<= 1e-12` at the same points; this fixes the contact construction. Until it passes the contact term is not built and arm W reads only `r < k_c`.
- **GW-FLOOR.** `|m_b| <= max(5 nu_0, 5e-8)` on the two undriven axes at `r = 0.1 k_c`.

**Paper prediction (DERIVED for the lower leg, EXPECTED for the upper).**
- *Lower leg, DERIVED.* The origin's local form depends on the hop weights only at momenta `|k_a| <= r + p`. For `r + p < k_c` the window is flat there, so `theta = (1+eps) alpha p` exactly, the sub-step matrices, vertices (the quotient equals the derivative in the flat part) and photon band are arm H's, and `m_a(r) = -eps(2+eps)/(4(1+eps))`, `m_b = 0`, exactly, for `r <= k_c - p`. The logarithm collected from the regulator up to `k_c`: `lambda(eps) ln(k_c/rho)`.
- *Upper leg, EXPECTED.* For `r > 2 k_c` only the slab `|l_a| < 2 k_c .. 4 k_c` of the sphere sees the drive, and there `l_a`, `k_a` are small against `r`: the driven turn `eps alpha k_a w` is `O(eps k_c/r)` against the undriven electron's `O(1)` transverse turn, and the polarisation-`a` vertex weight `1 + eps w` multiplies a piece that is the quadrupole at the equator. So `r^3 <g_a - g_a^0> ~ pred x (2 k_c/r) x O(1)`: it falls as `k_c/r`, its integral `int dr/r x k_c/r` converges at `r ~ k_c` and adds a finite edge constant, not a logarithm. At `r = 20 k_c` the ratio is `~ 0.1`.
- *Hence W-below.* The logarithm runs over every decade from the regulator up to the cutoff and not above. W-above (the coefficient where the drive is absent, or only in the edge) contradicts the identity of the lower leg.

**Cutoffs.** `k_c = 2e-2, 2e-3, 2e-4`, a decade apart. The top is set by the upper leg `20 k_c <= 0.4`, which keeps it below the lattice scale where the quadrupole is still the local form; the bottom by the shell mesh, which starts at `RMIN = 1e-6`, and the lower leg `r = 0.1 k_c, 0.01 k_c = 2e-5, 2e-6`. Spans `ln(k_c/1e-6)`: `9.9, 7.6, 5.3` e-folds. The window's own spacing is as wide as these two limits allow (`2e-4 .. 2e-2` is two decades; a fourth cutoff would put the lower leg under `RMIN` or the upper leg into the lattice scale).

**Staked, before any run (exactly one outcome per result).** Readings at `eps = +0.02, -0.02, +0.03, -0.03`, `a = 0`, each `k_c`:
- *Lower leg (L):* `|m_a(r) - pred(eps)| <= max(1e-4 |pred|, 5e-8)` at `r = 0.1 k_c, 0.01 k_c`; and the ladder step `X_a(0.1 k_c) - X_a(0.01 k_c)` equals `lambda(eps) ln 10` within `max(1e-7, 3 |step at eps = 0|)` (S2's bar, `pred` from the table in section 1).
- *Upper leg (U):* `|m_a(20 k_c)| <= 0.25 |pred|` (the estimate `0.1`, with the factor `2.5` for the unknown `O(1)`).
- *Absent below (A):* `|m_a(r)| <= max(5 nu_0, 5e-8)` at `r = 0.1 k_c` (and the same for `0.01 k_c`).
- *Edge (E):* `|m_a(r)| > 0.25 |pred|` at some `r` in `[2 k_c, 40 k_c]` other than `20 k_c`, reported.
Branches (first that applies):
- **W0, instrument fault.** GW-MAP, GW-WARD, GW-WARD2 (if the contact is built), GW-FLOOR or a plant below fails.
- **W-below.** L holds at every `k_c` and every `eps`, and U holds at every `k_c` and every `eps`. Reading: the logarithm runs over the scales below the cutoff down to the regulator, `lambda ln(k_c/rho)` plus an edge constant; a slow drive collects every decade beneath it and none above.
- **W-above.** A holds (no coefficient below the cutoff) and E or `|m_a(20 k_c)| > 0.25 |pred|` holds. Reading: the coefficient sits where the drive is absent or only in the edge; report `m_a(r)` over the profile.
- **W-neither.** Anything else: L fails with `|m_a - pred|` above the bar but A fails too (a partial coefficient), or L holds and U fails (the logarithm continues above the cutoff). Report the profile `m_a(r)` at `0.01, 0.1, 0.5, 1, 2, 5, 20, 40` times `k_c`.
Plants (each to the gate or branch that must catch it): **PW1** the window on the electron only (photon from the undriven list): GW-MAP; **PW2** the legacy midpoint vertex in the ramp: GW-WARD; **PW3** the window applied as `1 + eps w(|k|)` on the photon's argument `l` instead of `l/2`: GW-MAP and L at `r = 0.5 k_c`; **PW4** `w = 1` everywhere (arm H): must read W-below and `m_a(20 k_c) = pred`, so U fails: the arm's discriminating control.

**Reported table, not a stake: the amplification.** Defined as the driven axis's logarithmic shift per `eps` divided by the undriven band price `X_F = 0.0205132` (the instruction's `0.0205138` differs in the sixth decimal; the records say `0.0205132497, ...448, ...440`), from the closed form `lambda/eps = 1/(4 pi^2) ln(span)`, `span` the ratio of the scale below which the drive acts to the exclusion scale: `dX/d eps = 0.0253303 x 2.302585 x N = 0.058325 N` for `N` decades.

| span (decades) | `dX_a/d eps` (first order) | amplification, `dX_a/d eps / X_F` | at `eps = 0.03` (exact `lambda`) |
|---|---|---|---|
| 1 | `0.0583` | `2.8` | `2.8` |
| 10 | `0.583` | `28.4` | `28.0` |
| 21 | `1.225` | `59.7` | `58.8` |
| 35 | `2.041` | `99.5` | `98.1` |

The "sixty-fold" is 21 decades; a drive reaching 35 decades would give about a hundred-fold. These are the logarithm's part only: the driven axis's finite remainder `S~_aa` is added to them and is not known (arm H measures it, about `0.02` to `0.05` at the order of the Jacobian term, `1` to `3` in these units). The amplification is per unit `eps` in the hop weight at the wavelengths below `k_c`; the window decides how many decades the `eps` acts over.

## Closing table: every review item, ruling and round-2 item to the v3 line

| id | v3 line(s) |
|---|---|
| B-1 | 89 |
| B-2 | 27, 75, 87 |
| B-3 | 45, 110 |
| B-4 | 136 |
| F1 | 58 |
| F2 | 132 |
| F3 | 78, 86, 126 |
| F4 | 130 |
| F5a | 90 |
| F5b | 43, 109 |
| F5c | 87 |
| F5d | 111 |
| F6 | 87 |
| F7 | 98 |
| F8 | 13, 15 |
| F9 | 170 |
| F10 | 32 |
| N1 | 88 |
| N3 | 91 |
| N5 | 76 |
| N6 | 125 |
| N8 | 43 |
| ruling G-LOC | 67 |
| ruling DIAL-units | 15 |
| R2-G-LOC | 92 |
| R2-F8 | 15 |
| R2-arm-E | 17 |
| R2-S7 | 140 |
| R2-e_R | 76 |
| N2 | S2 bar, section 5 |
| N4 | C kept as C_u (S5); restored when G-LOC passes (section 1, "The remainder") |
| N7 | S1: `a = 1, 2` at `+-0.02` (section 5) |
| R2 transverse constant | G-LOC item "What it does not test"; section 1 `I_loc` undriven line |
