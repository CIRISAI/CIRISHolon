# LORENTZ-3D: the partners on the beat, with light on the beat's first band

FROZEN 2026-12-03, committed alone, before any code for it exists and before any integral of it is taken. It went through three
adversarial review rounds (`lorentz3d_prefreeze/REVIEW.md`, `REVIEW_2.md`, `REVIEW_3.md`; the last asked for one deletion in GY-C,
made here). The pointwise derivation it quotes is `lorentz3d_prefreeze/REPORT.md` (called the REPORT below) and the origin constant's
is `lorentz3d_prefreeze/REPORT_CY.md` (REPORT_CY); both are scratch work at generic points, their scripts are not part of the
repository, and the Rust gates of section 2 repeat every number taken from them. The reviewer's own seeds and numbers are marked as
the reviewer's. The pre-freeze gates of section 2.0 were met in that scratch work, with the values quoted beside each. Every number
below that is not quoted from a record is an algebraic or counting statement from the node list and the stored code, and is marked
as such. None of these is an integral over `F`.
Records will be `conformance/unify/lorentz3d_runs/`. `LORENTZ2_STAKE.md` with `LORENTZ2_RESULTS.md`, `LORENTZ3_STAKE.md`, and `LORENTZ3C_STAKE.md`
with amendments 1 to 3 and `LORENTZ3C_ROUTE_R.md` are used by reference where named. Nothing here edits them.

## 0. The question, and what has been seen

LORENTZ-2: on the single frame, a selectron built from the walk's own resolvent and a photino that is the walker at half momentum, taken twice, add
`delta_f^Y = 0.0885434` to the electron's one-loop speed shift, `1.141` times the photon loop's `0.0775832` and of the same sign; the total is
`kappa = -6.5584`. LORENTZ-3C route R: on the beat of three frames, with light in its first band `F = {l : s(l) > 0}` (`s(l) = (1/2) Re tr U_P(l/2)`,
volume `4.959683`), the electron alone has one regulator-free speed shift, the band price `X_F = 0.02051` (`kappa = -0.810`), equal on the three axes
to `6e-9`, by `X = -[(2 pi)^-3 PV Int_F g + 1 / (24 pi^2)]`. The question: **on the beat, do the partners add one more regulator-free number, equal
on the three axes, what is it, and does it add to the slowing there as it does on the single frame.**

Seen before this stake: the two records above, and nothing else. No partner integral, ladder point or formula value exists on the beat or on
`triple_list()`. The facts below are counted from `NODES.md`, `REGION.md` and `RESIDUE1.md` and from the code, not integrated:

- In `F` the only beat node `k` with `-k` in the closure of `F` is `k = 0` and the six face nodes `k = -+(pi/3) e_a` (`U = -1`, on the fold `s = 0`).
  The eight off-axis `U = -1` nodes `theta eps` lie at radius `1.1536`, against the fold's `1.0662` on the body diagonal.
- The photon's phase `w_B(l) = 2 asin sqrt(1 - s^2)` equals `2 Omega_P(l/2)` on `F`, `Omega_P in [0, pi]` the beat's quasi-energy. So the photino's
  beat step `W_P(l) = U_P(l/2)^2` has eigenphase `w_B` on `F`, `-1` on the fold, and the swapped labels beyond it.
- On `triple_list()` (`U_P = F^3`) photon W equals the single frame's photon wherever `3 omega(l/2) < pi/2`.

Seen pointwise (REPORT, no integral over any region; 8 points of `F`, seed 20261203): the shift lemma holds to `1.0e-15` to `1.8e-15` for the photino of section 1.3 (arm P) and fails by `5.3e-2` for the uniform principal cube root; the cycle-summed per-axis readout agrees on the three axes to `2.5e-12` for P and differs by `3.9e-2` for the uniform root; the node condition holds to `2.7e-15` for every construction; `nb = 1` equals LORENTZ2 to `9e-16`; the origin's degree `-3` part is `a = -1/4`, `g_j = -(1/4)(1 - 3 n_j^2)` per `r^3`, the gauge loop's monopole and the opposite quadrupole; the six fold points are not singular (`g rho^2 -> 0`).

Not seen: any partner value on any region; any partner ladder point; the origin constant `C_Y`.

Scope. Electron's shift only. The partners' effect on light's speed on the beat is not computed (LORENTZ2's T1' rests on the shift `U(k + pi e3) = -U(k)`,
which the beat lacks, `LORENTZ3_STAKE.md` section 3), so `kappa = -4 pi^2 (X_F + X_Y)` below carries `kappa_gamma = 0` as an assumption, as `-0.810` does.

## 1. Definitions

Notation as `LORENTZ3_STAKE.md` and `LORENTZ3C_STAKE.md`: `L = beat_list()`, blocks `B0 B1 B2` in matrix order (`B2` applied first), `nb = 3`,
time position of block `b` is `2 - b`, `U_P(k) = B0 B1 B2 = s - i v . sigma`, `Omega_P(k) = atan2(|v|, s) in [0, pi]`, beat fugacity `Z = z^3`,
`z > 0` real. `k = p - l`. `delta = bi - bo` for an out-block `bo` and an in-block `bi`. Everything per `e^2`, cell = frame = 1.
`F`, `X_F`, the readout (`Z = exp(-3 mu)`, `Z_B = exp(-1.8 mu)`, `p = 0.8 mu e_j`), the ladder `k = 5 .. 9`, windows, floors, "runs", "settles",
"alike" are `LORENTZ3C_STAKE.md` section 1 and amendment 2 section 2, unchanged.

### 1.1 The rule that is forced, and the rule that is adopted

Forced: the partners must be the partners of the photon this campaign uses. Photon W's amplitude per frame is `1/(4 sin(w/2))`, `w = w_B/3`, so
the vector multiplet's wave-function factor is `Z_ph(l) = cos(w/2) = cos(w_B/6)`, the exact analogue of LORENTZ2's `Z = cos(omega_g/2)`
(`LORENTZ2_STAKE.md` section 1: the photon's `cos(w/2)/(2 sin w)` and the photino's `Z (zeta - W)^{-1}` share the factor).

Ruled (D1, section 1.8): the selectron and the photino run on the frame clock, the beat phase divided by three, as photon W does. The electron is the one field that is not rooted: it is the beat walker with its three real frames.

### 1.2 The selectron on the beat

`Omega~(k) = Omega_P(k) / 3 in [0, pi/3]` (quasi-energy per frame), frame-time propagator
`D_sel(tau, k) = e^{-i Omega~ |tau|} / (2 sin Omega~)`, `tau` in frames, the electron's Feynman assignment. It is the cube-root unfolding of the beat
resolvent: `prod_{r=0..2} (z w^r + 1/(z w^r) - 2 cos Omega~) = Z + 1/Z - 2 cos Omega_P` (`w = e^{2 pi i / 3}`), and `det(Z - U_P(k)) = Z (Z + 1/Z - 2 cos Omega_P)`,
so the free multiplet's mode-by-mode cancellation (LORENTZ2 S1) holds on the beat per beat. It is not the leapfrog of the beat's step
(`2 cos Omega_P = tr U_P`, one site per beat; amplitude `1/(2 sin Omega_P)`), and not a frame-resolved Hill equation with `K_m = tr F_m` (D1 lists both).
On `triple_list()` it equals the single frame's selectron wherever `Omega_f(k) < pi/3`: `Omega~ = omega`, amplitude `1/(2 sin omega)`.

### 1.3 The photino on the beat

Beat step `W_P(l) = U_P(l/2)^2 = s_W - i v_W . sigma`, `s_W = s^2 - |v|^2`, `v_W = 2 s v`, `(s, v) = (s, v)_P(l/2)`. On `F` (`s > 0`) its eigenvalues are `e^{-+ i w_B}`, `w_B = 2 Omega_P(l/2)`. At `s = 0` it is `-1` (the photino has the photon's fold; its labels swap beyond it).
The photino's soft set in `F` is `{0}`. In the code `w_B = 2 omega_of(walk_matrix(L, l/2))`, not `2 asin(...)`.

Time slots `t = 2 - b`, `f_t = B_{2-t}(l/2)`, `U_P(l/2) = f_2 f_1 f_0`. The photino is inverted (the `eps` contraction, D3), so it meets the frame factors in the reverse of the electron's order.

**Arm P (primary; the campaign's headline).** The photino is built from the half-momentum walk's own frame factors, inverted, in the order the photino meets them: the doubled inverse sequence in time order is `a_i = f_{(2-i) mod 3}^{-1}(l/2)` (`i` an integer, indices mod 3), and the photino's step at slot `t` is the pair of consecutive elements `Phi_t = a_{2t+o+1} a_{2t+o}` (later element on the left), indices of `Phi` mod 3. **The offset is `o = 0` for every gate and every run** (only `o mod 3` matters; `g_j` is independent of it to `1.2e-12`, but `Sigma` away from `Z = 1, P = 0` differs between offsets by `8e-3` (reviewer) to `2.9e-2` (REPORT), so gates on `Sigma` (G3Y, CG1Y, the ladder pieces) are reproducible only with `o = 0`). The in-slot is `t = t(bi)`. The transport from the in-slot is `T(tau) = Phi_{t+tau} ... Phi_{t+1}` for `tau >= 1`, `T(0) = 1`, `T(-n) = (Phi_t Phi_{t-1} ... Phi_{t-n+1})^{-1}`. The monodromy is `M_t = Phi_{t+3} Phi_{t+2} Phi_{t+1}` (`= Phi_t Phi_{t+2} Phi_{t+1}`), which is `W_P(l)^{-1}` up to conjugation and exactly `W_P(l)^{-1}` for `o = 0`, `t = 2`. `P_u` projects on its eigenvalue `e^{-i w_B}` (the `n_hat . sigma = +1` eigenspace of `M_t = s_M - i v_M . sigma`, `n_hat = v_M/|v_M|`), `P_l = 1 - P_u`. With this `T(tau + 3) P_u = e^{-i w_B} T(tau) P_u`, which is what the closed form below uses; the matrix `Phi_{t+2} Phi_{t+1} Phi_t` is a different object (`Phi_t^{-1} M_t Phi_t`) and is not the monodromy. The kernel is
`K(tau; l) = Z_ph(l) T(tau) [ P_u theta(tau >= 1) - P_l theta(tau <= 0) ]`, `Z_ph = cos(w_B/6)`.
Because the pairing rotates with the slots (`Phi'_t = Phi_{t+1}` for the shifted list), the kernel for the same physical sites is unchanged by moving the last frame to the front: arm P is screw-covariant by construction (REPORT section 2).

**Arm A (second, run and reported beside P).** For `c = 0, 1, 2` let `M_c = a_{2c+5} ... a_{2c}` (six factors, later on the left, `a` indices mod 3; a conjugate of `W_P(l)^{-1}`, equal to it for `c = 0`). The photino has the same step `W_c` in every slot, the principal cube root of `M_c` (angle `theta/3`, axis of `M_c`, `theta` in `[0, pi]`), with `P_u`, `P_l` the eigenprojectors of `M_c` (`P_u` on `e^{-i w_B}`), and the kernel of section 1.3, `K_c(tau) = Z_ph T(tau) [P_u theta(tau >= 1) - P_l theta(tau <= 0)]`, with `T(tau) = W_c^{tau}`. `Sigma^Y_A = (1/3) sum_{c=0,1,2} Sigma^Y(W_c)`. (`c = 0` alone is the plant PP0.) Covariant (shift lemma `1.0e-15` REPORT, `4.0e-15` reviewer); differs from P pointwise by `5.6e-4` in `g_j`.

**Plants, not arms.** The uniform photino at one origin (REPORT's Ua; shift lemma `5.3e-2`, axes unequal by `3.9e-2`); the same on `W_P(-l)` (Ub, D3b; `6.6e-2`); the pair factorisation of the `W_P(-l)` sequence (Pb; `1.0e-2`); per-frame squares `Phi_t = f_t^{-2}` (Sq; covariant but its beat phase differs from `w_B` by up to `4.9e-3` inside `F`, the wrong band).

### 1.4 The loop and the contact on the beat

Vertices: one on-site Yukawa vertex after each frame, three per beat (D4), `H_Y(t) = sqrt 2 e (phi^* lambda^T eps psi + h.c.)`. External electron chains at `p`, out-block `bo`, in-block `bi`:
`A_out(bo) = B_0 ... B_{bo-1}`, `C_in(bi) = B_{bi} ... B_2`. One block: `A_out = 1`, `C_in = U(p)`.

`Sigma^Y,loop(Z, p; l) = -2 sum_{bo, bi} A_out(bo) N_{t(bi)}(delta) C_in(bi)`, `delta = bi - bo`,
`N(delta) = sum_{J in Z} Z^{-J} D_sel(|3J + delta|; k) K(3J + delta; l)`, `k = p - l`, `D_sel(tau, k) = e^{-i Omega~ |tau|}/(2 sin Omega~)`, `Omega~ = Omega_P(k)/3`.

The electron weight is `Z^{-J}` (all `J`, both orderings, `LORENTZ3_STAKE.md` section 3 and its CORRECTION), equivalently `z^{delta} z^{-tau}`; the weight `z^{-tau}` is wrong (it fails the aliasing tie at `1e-3` relative) and is a plant. Since `T(tau + 3) P_u = e^{-i w_B} T(tau) P_u`, the series close:
`N_t(delta) = z^{delta} Z_ph/(2 sin Omega~) [ T(r') P_u q^{r'}/(1 - q^3 e^{-i w_B}) - T(-n0) P_l b^{n0}/(1 - b^3 e^{-i w_B}) ]`, `q = e^{-i Omega~}/z`, `b = z e^{-i Omega~}`, `r' = delta mod 3 in {1,2,3}`, `n0 = (-delta) mod 3` (REPORT section 1).
The wrap relation is `N(delta - 3) = Z^{-1} N(delta)`.
`Sigma^Y,c(p; l) = - nb Z_ph(l)/(2 sin Omega~(p - l)) U_P(p)`. `Sigma^Y = loop + contact`, `e^2 int d^3l/(2 pi)^3` over the region. The definition is the time-domain sum; gate G3Y checks the closed form against `sigma_y_ref`.

Two closings. The closed form above is the inside closing. The outside closing replaces the hole coefficient `(1 - b^3 e^{-i w_B})^{-1} b^{n0}` by the sum of the residues at the poles outside the unit circle of the frame frequency, as `lorentz2::pole_coeffs` does for `nb = 1`; it equals the inside form identically (on one block the two are algebraically identical, reviewer), so G3Y(i) catches an implementation slip, not a defect of the definition. Plant PP4 exchanges `a` and `b` in the inside form only.

### 1.5 Readout and route R for the partners

`A_Y`, `B_Y,j`, `delta_Y,j = A_Y - B_Y,j` exactly as `LORENTZ3C_STAKE.md` section 1 with `Sigma^Y` in place of `Sigma` (`v_j` from `vs_of(walk_matrix(L, p))`).
Route R: `X_Y,j = -[ (2 pi)^-3 PV Int_F g^Y_j + C_Y ]`, `g^Y_j = (1/2) tr d_Z Sigma^Y(Z, 0; l)|_{Z=1} + Re[(i/3) d_{p_j} c_j^Y(1, p; l)]_{p=0}`, spherical PV about `l = 0`.
`C_Y` (REPORT_CY): `C_Y(kappa, xi, p) = (1/(16 pi^2)) { ln[kappa^2/(xi^2 + (3p)^2)] - 2/3 }`: the gauge loop's constant with the sign of the `2/3` flipped. At the stake's readout `(kappa, xi, p) = (3, 1.8, 0.8)` the logarithm vanishes and `C_Y = -1/(24 pi^2) = -0.0042217` (the gauge `C_G = +0.0042217`), so `X_Y = -(2 pi)^-3 PV Int_F g_Y + 1/(24 pi^2)`. Same for arm P and arm A. Status of the evidence, as it is: the sign and the `2/3` are derived (bipolar-coordinate integral of the local form; the sign comes from the strip term, `l_hat_j` against `n_j`); the local form agrees with the exact integrand to `[0.99997, 1.00023]`; on balls of radius `<= 0.05` the exact integrand's regulated integral differs from `PV + I_0^Y` by `0.7e-3` to `5.5e-3` raw (of `1.047`), limited by the angular rule at the `1/|l - p|` spike (about `2e-3`), so numerically the constant is fixed to about `0.3 %` of `2/3`; its dependence off the circle `xi^2 + (3p)^2 = kappa^2` rests on the derivation alone and was not checked against the exact integrand. The reviewer redid the local-form bipolar integral numerically (`-1.047294` partner, `+1.047026` gauge, against `pi/3 = 1.047198`). **`C_Y = -1/(24 pi^2)` is gated by GY-C alone**: SY3 cannot see it (a wrong sign shifts `X_Y` by `0.0084`, below `N_Y >= 9.5e-3`).

Total: `X_tot,j = X_F + X_Y,j`, `kappa = -4 pi^2 X_tot`.

Derived consequence (not a stake): at this readout the origin shares of the gauge loop and the partners cancel in the sum. The constants are `C_G + C_Y = +1/(24 pi^2) - 1/(24 pi^2) = 0`, and the degree `-3` parts of `g_j` cancel pointwise (monopole equal, quadrupole opposite). So `X_F + X_Y = -(2 pi)^-3 PV Int_F (g_G + g_Y)`: the origin contributes nothing to the sum. Off the circle `xi^2 + (3p)^2 = kappa^2` the constants add to `2 ln[kappa^2/(xi^2 + (3p)^2)]/(16 pi^2)`, not zero; that rests on the derivation alone.

### 1.6 Singular points of the partner diagrams in F

The beat sum has its poles where `Omega_P(-l) + w_B(l) = 0 mod 2 pi` at `Z = 1`, `p = 0`. Both terms lie in `[0, pi]` on `F`, so the sum is `0` or `2 pi`, only when both are `0` or both are `pi`. The same condition governs the gauge loop; the partners add no new resonant locus.

| point in closure(F) | what is there | behaviour of `g^Y` | status |
|---|---|---|---|
| `l = 0` | photino and selectron soft, cones one cell per frame | degree `-3`; `r^3 a = -1/4`, `r^3 g_j = -(1/4)(1 - 3 n_j^2)` at `r = 1e-4` for every construction: a pure `l = 2` harmonic with the gauge loop's monopole and the opposite quadrupole; `G_A = G_B = -2`, `G_delta = 0` | pointwise confirmed (REPORT 8); `C_Y` derived (section 1.5) |
| `+-(pi/3) e_a` (six) | photino at the top of its band, selectron at a `U = -1` node: sum `2 pi` | not singular: the particle and hole poles cancel at `Z = 1, p = 0` (`T2`), `g` finite (`0.28, -0.42, -0.42` to `0.17, -0.33, -0.33` along the axis ray, `rho = 1e-1 .. 1e-3`), `g rho^2 -> 0`; the gauge loop keeps `rho^2 |g| = 0.0019, 0.010, 0.061` there | pointwise confirmed (REPORT 9) |
| any other | none: on 20274 points of `F` `|1 - e^{-i(Omega_P(-l) + w_B)}|/dist(l, {0, six points}) in [0.2147, 5.9883]`, `Z_ph >= 0.86603`, `sin(Omega_P(-l)/3)/|l| >= 0.7359` | | pointwise confirmed (REPORT 10) |

Outside `F`, named and not run: at `+-(2 pi / 3) e_a` the photino is soft and the selectron is at `U_P = +1`; the partner loop carries a logarithm there, so arms K, V and N get partner logarithms and the partner price exists on `F` only.

What must be proved or measured for the partner price to be one regulator-free number:
1. The origin: the degree `-3` part is a pure `l = 2` harmonic (done pointwise; gate GY-O at `r = 1e-4`, five directions, `1e-6`), and the sphere measurement `G_A = G_B,j = -2`, `G_delta,j = 0` to `2e-3`.
2. The six fold points: `|g|` bounded to `rho = 1e-3` on three rays (gate GY-B).
3. No other pole in closure(F): the exact node list and the scan of REPORT 10 (gate GY-B scan).
4. `C_Y` (section 1.5): derived; gate GY-C.
5. The node condition `T2`: holds for every construction (REPORT 6); it does not discriminate between them.
6. The three axes agree: proved for arm P and arm A by the shift lemma (section 1.7), tested by gates 1 and 2 of section 2.0.

### 1.7 The three axes

The relabel `Sigma_{pi L}(pi p; pi l) = R Sigma_L(p; l) R^+` holds for every field built from the list. With the shift lemma
`Sigma_{L'}(Z, P; l) = F3(P)[Sigma_L + Delta_Y]F3(P)^{-1}`, `Delta_Y = (Z^{-1} S_{i2} U(P) - S_{i2}) + (Z U(P)^{-1} S_{o2} - S_{o2}) + (U(P)^{-1} S_{22} U(P) - S_{22})` (the gauge loop's `Delta`), the steps of `RESIDUE3.md` go through: `b_{j+1}(pi l) - b_j(l) = T(pi l)`, `T(l) = (1/2) tr[S_{o2} - S_{i2}]` at `Z = 1, P = 0`, `sum_n T(pi^n l) = 0`, so on any `pi`-invariant region (`F`, the spherical PV exclusion) the three axes agree. It holds exactly for arm P (`1.0e-15` to `1.8e-15`, six offsets) and arm A (`1.0e-15`), and fails for the uniform photino at one origin (`5.3e-2`). The selectron factor is exactly invariant (`D_sel` depends on `k` through `Omega_P(k)` only) and the contact is conjugated exactly.
Consequence for the stake: alikeness of the three axes is a consequence of the construction for P and A, not a discovery; what is tested is the gate (the code) and the ladder (that the integral closes without a logarithm).

### 1.8 Decisions

Ruled by the lead:
- **D1 the selectron's clock: the frame clock.** `Omega~ = Omega_P/3`. It is the only clock the three-equal-frames tie selects. Covariance does not select it (any `k`-dependence through `Omega_P(k)` is invariant); the beat clock (amplitude `1/(2 sin Omega_P)`, vertices at beat boundaries) is a plant (PP9), and the Hill equation is not run.
- **D2 the photino.** Arm P headline, arm A beside it, the uniform root at one origin and the per-frame squares as plants (section 1.3).
- **D3 the label: `W_P(l)^{-1}`.** Forced once the photino is built from the half-momentum frame factors in pairs; `W_P(-l)` fails the shift lemma by `1.0e-2` (plant).
- **D4 vertex sites: after each frame, three per beat.** The vertex set must be the same at every slot to be rotation invariant. One site per beat, held at a fixed block index in the shifted list, fails gate 1 and gate 2 of section 2.0 (reviewer, six generic points: gate 1 residual `0.2` to `0.9`, gate 2 spread `8.5e-3`); it is plant PP10 and is no longer a conjecture. Carried to the same physical frame in the shifted list (block index `b* + 1`) the lemma holds to `5e-16`, so the failure is that the site set is not rotation invariant, not an inconsistency in the one-site loop. The before-frame placement is not run.
- **D5 `Z_ph = cos(w_B/6)`**, forced by the pairing with photon W. **D6 region `F`.**

## 2. Instrument and gates

Instruments: route R's CPU evaluator (`lorentz3c_formula.rs`, mode switched to `Sigma^Y` or `Sigma + Sigma^Y`), independent of the lane by construction (it calls the Rust referee); the regulator ladder on the GPU lane
(`Sigma^Y` ported, the lane's referee the Rust integrand) with `LORENTZ3C_STAKE.md` section 2's gates CG1, CG1v, CG4, CG8, CG9, and CG3f for `F`, in their partner forms (named CG1Y etc.).
Quadrature, windows, `T` and `T2`, floors, `K = -9.465`: as 3C.

### 2.0 Pre-freeze gates (pointwise, no integral; bars and the REPORT's values for arm P)

1. **Shift lemma**, 20 fixed `(Z, P, l)`, `Delta_Y` with the `Z^{-1}`, `Z` factors: residual `<= 1e-12` for arm P (REPORT `1.0e-15` to `1.8e-15`; reviewer `1.4e-15` to `7.2e-15`, arm A `4.0e-15`); the plants PP0, PP0b and PP10 must exceed `1e-6` on this gate (the uniform photino at one origin: `5.3e-2` at the REPORT's seed, `3.0e-2` at the reviewer's); the per-frame squares (PP0c) pass it, being covariant. Without the `Z^{-1}`, `Z` factors the residual is `0.26`, with plain conjugation `1.9`.
2. **Cycle-summed per-axis `g_j`** at 8 points of `F` (seed 20261203): `S_j(l) = sum_{n=0}^{2} g_j(pi^n l)`, `pi l = (l_2, l_0, l_1)`; spread `= max_j S_j - min_j S_j <= 1e-10` for arm P (`2.5e-12`; reviewer `1.4e-12`; arm A `1.2e-12`); PP0 must exceed `1e-6` (`3.9e-2` REPORT) and PP10 likewise (`8.5e-3`) on this gate (PP0b is staked on gate 1 only, section 3).
3. **Node condition T2** `<= 1e-13 max(1, 1/sin Omega~)` at 1000 `l`: passes for every construction (`2.7e-15`); gives no discrimination.
4. **`nb = 1` against `lorentz2::sigma_y`** (loop and contact): `<= 1e-13` (`9e-16`, `2.2e-16`).
5. **GY-R2, aliasing tie on `triple_list()` with the weight `Z^{-J}`**: `<= 1e-10` (REPORT `2.3e-13` absolute, scale up to `180`); a plant with the weight `z^{-tau}` must fail it (`1e-3` relative).
6. **Origin**: `r^3 a -> -1/4`, `r^3 g_j -> -(1/4)(1 - 3 n_j^2)` at `r = 1e-4`, five directions, to `1e-6`.
7. **Face points and scan**: `|g^Y_j| <= 1` to `rho = 1e-3` on three rays at each of the six points (REPORT largest `0.42`, reviewer `0.39`; derivative step `h <= rho/10`); the scan ratio of REPORT 10 `>= 0.1` (its sample minimum is `0.2147`).
8. **`C_Y`** (section 1.5): derived, gated by GY-C below.

### 2.1 Gates tied to LORENTZ2 and to route R

- **GY-N1 (one block).** `frame_list()` through the new code (`nb = 1`, photon W of the frame is the frame photon on the whole zone) returns LORENTZ2's `sigma_y` pointwise, loop and contact, both closings, at 1000 fixed `(z, p, l)` to `1e-13`; the stored pieces `Y_A_split_mu0.2`, `Y_B{0,1,2}_split_mu0.2` to `1e-7` (LORENTZ2's own order-to-order agreement); and the four-`mu` pieces through LORENTZ2's fit give `delta_f^Y = 0.0885434` (per axis from the stored pieces) to `1e-6`, and with the gauge pieces `0.0775832` and `kappa = -6.5584`. No new integral is quoted before this passes.
- **GY-R2 (three equal frames, pointwise).** The integrated tie of the single frame's `0.0885434` to `triple_list()` is not claimed: the beat's bands swap where `Omega_f(k) > pi/3` and photon W leaves the frame photon where `3 omega(l/2) > pi/2` (`LORENTZ3_STAKE.md` section 3, aliased channel), so the integrals over the zone differ. The tie that holds is `lorentz3_ref` R2's: with `G1 = G0 Sigma G0`,
  `G1_b(Z) = (1/3) z^{-2} sum_{r^3 = 1} r G1_f(z r)`, `Sigma_b` the beat code on `triple_list()`, `Sigma_f` LORENTZ2's `sigma_y` at complex fugacity `z r` (new `sigma_y_c`), valid where `Omega_f(k) < pi/3` and `3 omega(l/2) < pi/2`; `<= 1e-9` at three `(p, k)` and two `z`, a point outside printed and not asserted. The weight is `Z^{-J}` (REPORT 7: `2.3e-13` absolute); `z^{-tau}` is a plant. R2 does not discriminate between photino constructions (on `triple_list()` they coincide); it holds D1, D3, D4, `Z_ph`, the chains and the contact to the single frame.
- **GY-G (route R's gauge number).** The evaluator with the Yukawa term off returns `X_0, X_1, X_2 = 0.0204695950, 0.0204696000, 0.0204695958` (level 2) and `0.0205132497, 0.0205132448, 0.0205132440` (level 3) and `0.0205137979, 0.0205137930, 0.0205137922` (level 4, the reading; the reviewer's reading of the stored record), bitwise on the same code path. `X_tot` is the sum of the two.
- **GY-F1 (the frame's band price, optional).** If the evaluator is generalised to `frame_list()` (the zone, a cube, in place of `F`; patches at the faces), the gauge value must lie within `2.84e-3` of `0.0775832` and of `0.0764796` (1Q's floor, and the two differ by `1.1e-3`), and `X_Y` within `2.84e-3` of `0.0885434`. Reported; not required.

### 2.2 The partner gates proper

- **GY-S1 (selectron).** `Pi_r (z w^r + 1/(z w^r) - 2 cos Omega~) = Z + 1/Z - 2 cos Omega_P`. **GY-S2 (photino band).** `W_P = U_P(l/2)^2` has eigenphase `w_B` on `F` to `1e-12`; arm P's monodromy `M_t = Phi_{t+3} Phi_{t+2} Phi_{t+1}` is conjugate to `W_P(l)^{-1}` (and equal to it for `o = 0`, `t = 2`) to `1e-12`; the band phase of any pair-step construction equals `w_B` to `1e-12` (per-frame squares differ by up to `4.9e-3`). **GY-S3 (free vector multiplet).** Arm A: `W_c^3 = M_c`; `Z_ph (zeta - W_c)^{-1} = (1 - W_c^{-1}/zeta) Z_ph/(zeta + 1/zeta - 2 cos w)`. 2000 random points each.
- **GY-T2.** As gate 3 of section 2.0, plus the integrated `Sigma^Y(1, 0)` at most `1e-11` in magnitude per `e^2`. The before-frame placement is not run.
- **G3Y (closed form).** (i) Inside and outside closings agree pointwise to `1e-12` and integrated to `1e-7` at `mu = 0.2` (`A_Y`, `B_Y,0`); (ii) the closed form equals `sigma_y_ref` (time domain, explicit chains, `Z^{-J}`, offset `o = 0`) to `1e-10` at 20 fixed points on `beat_list()`, `triple_list()`, `frame_list()`. Note on (ii): `sigma_ref` sums the hole terms explicitly but adds the particle sum's geometric remainder in closed form, so (ii) tests the particle closed form only through the explicit window.
- **GY-O (the origin).** The sphere measurement at `l = 0`, `64 x 128`, partner loop: `G_A = G_B,j = -2` and `G_delta,j = 0` each to `2e-3`, in units `1/(16 pi^2)`. Confirmed pointwise by gate 6 of section 2.0; this is the sphere version.
- **GY-B (the fold points).** At each of the six points, along 64 Fibonacci directions into the half space of `F` at `rho = 1e-3, 1e-4, 1e-5` (derivative step `h <= rho/10`): `|g^Y_j| <= 1` at every ray and every `rho` (REPORT largest `0.42`, reviewer `0.39`; a growth as slow as `rho^{-1/2}` takes `|g|` above 1 between `rho = 1e-3` and `1e-5`, and any faster growth sooner). The largest `|g|` and the ratios `g(rho_{k+1})/g(rho_k)` are printed; a ratio above `1.5` is reported. A `|g|` above 1 is outcome Q1. (The bound is derived from the local form: `g` finite and direction dependent, REPORT `g_0 -> 0.146 .. 0.162`, `g_1 = g_2 -> -0.3334`.)
- **GY-C (the constant; ball test; the only gate of `C_Y`).** On balls about `l = 0` of radius `R <= 0.05` (`R = 0.05, 0.03, 0.02`), `mu = 2e-3, 1e-3, 5e-4`, arm P, axis `j = 0` and `j = 1`, `p = 0.8 mu e_j`, `Z = e^{-3 mu}`, `Z_B = e^{-1.8 mu}`, the regulated readout integral minus `(PV over the same ball + I_0^Y)`, `I_0^Y = -1.047198` raw (units `2/pi` of `1/(16 pi^2)`), must be at most, in magnitude at every `(R, mu)`, `0.4 mu (1 + ln(1/mu)) + 1.2e-3` raw at each `(R, mu)`: `7.0e-3` at `mu = 2e-3`, `4.4e-3` at `1e-3`, `2.9e-3` at `5e-4`. Derivation from the REPORT's table: all nine residuals are positive (`5.5, 2.8, 1.3; 4.0, 2.3, 0.87; 1.8, 1.5, 0.72` in units `1e-3`), a systematic `O(mu ln mu)` term and not noise; divided by `mu (1 + ln(1/mu))` they give `0.38, 0.35, 0.30` at `R = 0.05`, `0.28` at `(0.03, 2e-3)`, `0.125` at `(0.02, 2e-3)`, so the coefficient is at most `0.38 <= 0.4`; the 48-node angular rule differs from the 96-node one by `3.5e-3 - 2.3e-3 = 1.2e-3`, the additive term. All nine observed values lie under the bar (the closest, `R = 0.05` at `2e-3`, `5.5e-3` against `7.0e-3`). Margins against the wrong constants (misses `0.52` halved, `1.05` doubled, `2.09` sign, raw): at `mu = 2e-3` `74, 150, 300`; at `mu = 5e-4` `180, 360, 720`. (A requirement that the difference fall with `mu` at each `mu` step is inside the quadrature noise and is not made.) In `X` the bar at `5e-4` is `2.9e-3/(8 pi^3) = 1.2e-5`, below `e_R`. It sees the sign error and a factor of two; both are plants (PP13, PP13c). It does not resolve a change of `3e-3` raw in `I_0^Y` (`0.3 %` of `2/3`).
- **GY-SH.** Gates 1 and 2 of section 2.0, kept as gates of the run: a failure is outcome Q1.
- **RG1 to RG3, CG1Y to CG9Y.** `RG1` the evaluator calls the referee (by construction); `RG2` `e_R <= 5e-4`; `RG3` the three `X_Y,j` agree to `1e-7` (the gauge loop's `6e-9` at levels 2 to 4, `5.7e-9` at level 4; this is also SY2's route R clause, kept there as the record, since RG3 is a Q1 gate and fails first); the quadrupole consistency integral of `g^Y` over each shell is zero to `1e-9` relative; the lane gates as 3C.
- **Free.** `e = 0` gives `Sigma^Y = 0`, `delta_Y = 0` exactly.

## 3. Plants (each must fail the stated gate for the stated reason)

- **PP0 the uniform photino at one origin** (arm A's `c = 0` alone; REPORT's Ua, the v1 lean): must fail gates 1 and 2 of section 2.0 (above `1e-6`; seen `5.3e-2`, `3.9e-2`). Also run on the evaluator; its `X_Y` is reported against arm P's.
- **PP0b photino on `W_P(-l)`** (Ub; Pb): must fail gate 1 (above `1e-6`; seen `6.6e-2`, `1.0e-2`; reviewer `3.1e-2`, `8.3e-3`).
- **PP0c per-frame squares** (Sq): passes gates 1 and 2 and fails GY-S2's band clause (the pair steps' band phase differs from `w_B` by up to `4.9e-3`).
- **PP0d electron weight `z^{-tau}`**: must fail GY-R2 (`1e-3` relative).
- **PP1 photino with the electron's dispersion** (`photino_electron`: `W_P(l) = U_P(l)` in place of `U_P(l/2)^2`): must fail GY-S2 (eigenphase differs from `w_B`) and GY-R2.
- **PP2 coupling `e` for `sqrt 2 e`**: every Yukawa output halves; fails GY-O (`G_A = -1`), by scaling stored pieces.
- **PP3 the selectron's sign flipped** (loop and contact): GY-T2 still holds; fails GY-O (`G_A = +2`).
- **PP4 wrong contour** (`a` and `b` exchanged in the inside form only, as LORENTZ2's `swap`): fails G3Y(i) pointwise.
- **PP5 `eps` dropped** (`P_u` and `P_l` swapped in the kernel, `T` kept): fails GY-O (`G_delta,j != 0`) and GY-R2. (LORENTZ2's single-frame analogue was `0.025` per `ln(1/mu)` against a `1.3e-3` bound; the beat bound is GY-O's `2e-3`.)
- **PP6 contact dropped**: fails GY-T2 by `nb Z_ph / (2 sin Omega~)` pointwise; fails GY-R2.
- **PP7 photino at `Z_ph = 1`**: must fail GY-R2 pointwise (relative `1 - cos(w/2)`, `0.025` to `0.12` at 8 points of `F`, reviewer). Its shift of `X_Y` on the evaluator is reported, not required (`Sigma` is proportional to `Z_ph`, so `g^Y(Z_ph = 1) = g^Y/Z_ph`; the shift is of order `1e-4` to `1e-3`, sign unknown).
- **PP8 photino on the beat clock** (`w_B` per frame in place of `w_B/3`): fails GY-R2 and GY-S2.
- **PP9 selectron on the beat clock** (amplitude `1/(2 sin Omega_P)`): fails GY-R2; GY-B expected to fail (`g rho^2` growing like `1/rho` at the six points; counted, not run).
- **PP10 vertices once per beat, the site held at a fixed block index** `b*` in both the list and the shifted list: fails gate 1 (`0.2` to `0.9`) and gate 2 (`8.5e-3`) of section 2.0 (reviewer, six points). Measured, not a conjecture.
- **PP11 broken axes** (`control_list()` with its own photon W and partners, on the first band `F_c = {s_control(l/2) > 0}` of that list): the three `X_Y,j` must not be alike, or an axis runs (3C's CP4). Result-dependent, not derived; if it returns alike, PP11 is reported and is not a Q1.
- **PP12 the lane** (`alpha` of one sub-step changed by `1e-6` in the lane's partner integrand only): fails CG1Y.
- **PP13 origin constant with the gauge sign** (`C_Y = +1/(24 pi^2)`): must fail GY-C (a miss of `2.1` raw); and moves `X_Y` by `2/(24 pi^2) = 0.0084434`, `0.333` in `kappa`, about 40 per cent of the gauge band price. **PP13b `C_Y = 0`**: fails GY-C by `1.05` raw; moves `X_Y` by `0.0042`. **PP13c `C_Y` doubled and halved**: fail GY-C by `1.05` and `0.52` raw.

## 4. Staked, before the run

Blind in every value. No partner value on the beat has been seen by anyone. `N_Y` is `N` of 3C section 1 computed on the partner ladder, with `K = -9.465`; it is at least `9.5e-3`. Alikeness on the ladder `2e-4`, "settles", "runs": 3C section 1.

- **SY1 (the partner loop settles on F; arm P, arm A reported).** On the ladder `k = 5 .. 9` the partner loop alone settles on all three axes, and so does the total. The reasons it should: section 1.6 (no logarithm at the origin, finite `g` at the six points). It is a real stake: GY-O and GY-B are measured on the pointwise instrument, the ladder is the only thing that tests the whole integral.
- **SY2 (alike; the two arms).** Arm P (headline) and arm A each settle and have three `x_Y,j(Wb)` alike (ladder bar `2e-4`), and route R's three `X_Y,j` agree to `1e-7` for each (the gauge record shows `6e-9`). Staked on both arms; for each the three-axis agreement follows from the construction (section 1.7), so what is tested is the code and the closing of the integral. Arm P's clauses are read by Q3, Q4, Q2; arm A's and the route R clause are reported.
- **SY2b (P against A; reported, not staked).** Both arms run at levels 3 and 4 of route R (level 4 is the reading). Reported: `d_3`, `d_4` (`d_n = X_Y(P) - X_Y(A)` at level `n`), `|d_4 - d_3|` and `|d_4|/|d_4 - d_3|`; `d` is called resolved if `|d_4| > 2 max(|d_4 - d_3|, 6e-9)`, the partner run's own resolution, not borrowed from the gauge loop. The estimate `1e-5` is printed beside the value (`4.03e-3 x 4.96 x 5.6e-4`, treating the 8-point maximum `5.6e-4` of the pointwise difference as typical and of one sign over `F`; it is not a bound near the fold, and a bound would need the integral over `F`, which only the run supplies). Where `d` is resolved and large, the photino's construction is an open input to the partner price, named as such. No branch depends on it.
- **SY3 (the two routes agree; blind on both sides; arm P).** `|X_Y^R - X_Y| <= N_Y + e_R`, as S11 (levels as route R's). If it is not met while Q2's conditions hold, outcome Q5 applies: the formula of section 1.5 is wrong or incomplete for the partner loop on `F`, and that is the finding. SY3 does not test `C_Y`: a wrong origin constant (the sign, `0.0084`) is smaller than `N_Y`; GY-C is its only gate.
- **SY4 (the approach; blind; arm P).** `|delta_Y,j(mu_k) - X_Y^R| <= c mu_k (1 + ln(1/mu_k))` at `k = 5 .. 9` on each axis, `c = 1.0` (`0.038` at `k = 5`, `0.0034` at `k = 9`). The coefficient is derived as an interval and the value lies inside it: the upper end `c <= 1.22` is the largest bar that still sees `C_Y = 0` (PP13b, a shift of `0.0042` in `X_Y^R`) at `k = 9` (`c x 3.9e-4 x 8.85 <= 0.0042`); SY3 cannot see it (`N_Y >= 9.5e-3`), so SY4 at `k = 9` is, with GY-C, the stake that sees a wrong constant of that size. The lower end `c >= 0.5` is three times the gauge's `0.16` (the gauge ladder deviates from `X_F` by `0.0080` at `mu = 0.0125`, `0.0080/(0.0125 x (1 + ln 80)) = 0.119`, and its fit is `a = -0.16`; the partner's local form has the gauge's size): below it an unseen coefficient of the gauge's size would fail the stake for the wrong reason. `c = 1.0` exceeds the gauge's six times. A failure at `c = 1.0` means the approach has a coefficient above six gauge units, or a wrong constant; it changes no outcome. The fitted `a` and `c` are also reported.
- **SY5 (the sign; blind).** `X_Y > 0` and `X_Y > N_Y`: the partners add to the slowing on the beat as they do on the single frame (`delta_f^Y / delta_f^gauge = 1.141`). Met or not met; if `|X_Y| <= N_Y` it is not met and the sign is reported as undetermined. Beside it, `X_tot = X_F + X_Y`, `kappa = -4 pi^2 X_tot` and `X_Y / X_F`, the last against the single frame's `1.141`: reported, not staked (no prior on size: the beat's gauge price is the difference of `0.02474` and `0.00422`, and the Yukawa difference has no reason to keep the single frame's proportion).
- **SY6 (the node on the beat; algebraic).** GY-T2 holds on `beat_list()` and `Sigma^Y(1, 0)` has no `sigma` part after integration over `F`. Not blind: it is the prediction of section 1.6 item 5, a gate that is also a stake.

## 5. Outcomes: exactly one, taken in this order (Q1, Q3, Q4, Q5, Q2)

- **Q1 no reading.** A gate fails (GY-N1, GY-R2, GY-T2, G3Y, GY-O, GY-B, GY-C, GY-SH, RG, CG), a plant staked to return (every plant of section 3 except PP11 and PP7's shift on the evaluator, which are reported) does not return as stated, or the ladder or route R is not read.
- **Q3 the partner loop runs.** An axis of arm P's partner loop or of the total runs on `F`. The sphere measurement is then made at the origin and at the six fold points and reported (also when another instrument is not read).
- **Q4 settles, not alike.** Arm P settles on all axes and its three `x_Y,j` are not alike. By section 1.7 this is a defect of the code or of the closing of the integral, reported as one, not a finding about the partners.
- **Q5 settles, alike, the routes disagree.** Arm P settles and is alike on the ladder (SY1, SY2 first clause) and SY3 is not met: the formula of section 1.5 is wrong or incomplete for the partner loop on `F`; the values are not reported as a price.
- **Q2 regulator-free and alike.** Arm P settles and is alike on the ladder (SY1, SY2 first clause) and SY3 is met. The values are arm P's `X_Y` and `X_tot`, each with its floor.

The outcome is read on arm P alone: arm P's settling and alikeness on the ladder by Q3, Q4, Q2, and SY3 by Q5 and Q2.

SY2's arm A clause and route R clause, SY4, SY5 and SY6 are reported met or not met and do not change the outcome; SY2b is reported.

## 6. What it decides, and what it does not

Q2 says that on the beat, with light and its partners held to the photon's first band, the supersymmetric completion of the electron's loop has no logarithm above the floor down to
`mu = 3.9e-4`, with one value equal on the three directions, so the beat has one band price with the partners and one without, for the photino of section 1.3 (SY2b reports whether the covariant class, arms P and A, agrees; where it is resolved and large the price carries the construction as a named input), and the walk's own speed correction `X_tot` is known to the floor. SY5 says whether
the single frame's doubling survives on the beat. Q3 would say the partners bring a logarithm the electron alone does not, and the fold points or the origin carry it. SY2b says whether the photino's construction is an input.
It does not say the partner price is the walk's: the photino's pairing, the selectron's clock, the vertex sites and the momentum label are definitions (section 1.8), and the stake tests their consequences.
It does not include the partners' contribution to light's speed, the selectron's mass relation, the non-abelian part, any region other than `F`, or a cancelling setting; `kappa_tot` is stated as `-4 pi^2 X_tot` with `kappa_gamma = 0` assumed.
It does not claim the supersymmetric partner price on the beat is a convergent finding or a new one: no prior statement was searched for.

## 7. Code owed

New module `engine/crates/holon-unify/src/lorentz3d.rs` (re-exported in `lib.rs`), reusing `lorentz3.rs` (`Sub`, `beat_list`, `frame_list`, `triple_list`, `walk_matrix`, `vs_of`,
`omega_of`, `frame_blocks`, `time_positions`, `photon_w_band`, `PlantOpts`, `sigma_total_band`, the `Opts`/`PieceVal` ladder types and the `*_par_n` integrators) and `lorentz2.rs` (`su2`, `band_vs`, `comps4`). No change to `lorentz2.rs` or `lorentz3.rs` except two additions marked below.

```rust
pub struct YOpts3 {            // LORENTZ2's YOpts plus the decisions and plants
    pub e: f64, pub after: bool, pub z_one: bool, pub eps: bool, pub contact: f64,
    pub sel_sign: f64, pub coupling2: f64, pub swap_pole: bool, pub photino_electron: bool,
    pub sel_clock: SelClock,        // Frame (ruled), Beat (PP9)
    pub photino_clock: PhClock,     // Frame (ruled), Beat (PP8)
    pub photino_def: PhDef,         // Pairs{offset} (arm P), OriginAvg (arm A), UniformRoot (PP0), Squares (PP0c)
    pub photino_sign: Label,        // Inverse (ruled), Reflected (PP0b)
    pub sites: Sites,               // AllFrames (ruled), BeatOnly (PP10)
    pub weight: Weight,             // ZJ (ruled), ZTau (PP0d)
}
impl Default for YOpts3 { /* the rulings of section 1.8 */ }

pub fn selectron_phase(list: &[Sub], k: [f64; 3]) -> f64;                       // Omega_P(k)/nb (D1a)
pub fn selectron_amp(list: &[Sub], k: [f64; 3], o: &YOpts3) -> f64;             // 1/(2 sin Omega~)
pub fn photino_beat(list: &[Sub], l: [f64; 3]) -> (M2, f64);                    // (W_P(l), w_B) with w_B = 2*omega_of(U_P(l/2)), never asin
pub struct PhotinoBand { pub pu: M2, pub pl: M2, pub w: f64, pub z: f64 }       // projectors of W~(l); w = w_B/nb; z = cos(w/2)
pub fn photino_band(list: &[Sub], l: [f64; 3], o: &YOpts3) -> PhotinoBand;
pub fn chains(list: &[Sub], p: [f64; 3], o: &YOpts3) -> Vec<(M2, M2)>;         // (A_out(b), C_in(b)) per block
pub fn pair_coeffs(list: &[Sub], z_beat: C, k: [f64; 3], l: [f64; 3], delta: i64,
                   closing: Closing, o: &YOpts3) -> (C, C);                    // closed form of sum_J Z^{-J} D_sel K, particle and hole coefficients per delta
pub fn sigma_y_loop_l(list: &[Sub], z_beat: f64, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts3) -> M2;
pub fn sigma_y_contact_l(list: &[Sub], p: [f64; 3], l: [f64; 3], o: &YOpts3) -> M2;
pub fn sigma_y_total_l(list: &[Sub], z_beat: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> M2;
pub fn sigma_y_c(list: &[Sub], z: C, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> M2;  // complex fugacity, for GY-R2
pub fn sigma_y_ref(list: &[Sub], z: C, p: [f64; 3], l: [f64; 3], t_max: usize, o: &YOpts3) -> M2; // time-domain reference, as lorentz3_ref::sigma_ref
pub fn node_residual_y(list: &[Sub], l: [f64; 3], o: &YOpts3) -> f64;           // GY-T2
pub fn shift_lemma_residual_y(list: &[Sub], z: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> f64; // GY-SH (RESIDUE3 Step 3 for Sigma^Y)
pub fn g_y(list: &[Sub], l: [f64; 3], o: &YOpts3) -> [f64; 3];                  // route R integrand, 5-point stencils as the evaluator's derivative()
pub fn big_a_piece_y / big_b_piece_y(list, [j,] mu, o, tol) -> PieceVal;         // ladder pieces for the lane's referee and the CPU ladder
pub fn sphere_y(list: &[Sub], centre: [f64; 3], mu: f64, o: &YOpts3) -> (f64, [f64; 3]); // CG6 / GY-O: (G_A, G_B,j)
pub fn origin_constant_y(o: &YOpts3) -> f64;                                   // GY-C: C_Y; from REPORT_CY
```

Additions elsewhere:
- `lorentz2.rs`: `pub fn sigma_y_c(z: C, p: [f64; 3], l: [f64; 3], closing: Closing, o: &YOpts) -> M2` (LORENTZ2's `sigma_y` at complex fugacity; its `pole_coeffs` already works in `C` except `z: f64`).
- `lorentz3.rs`: nothing required; `loop_impl_w`'s `steps()` logic (the resonance `t = w_B + Omega_P(-l)`) is reused by the evaluator, so `photon_w_band` stays as is.

Evaluator modes (`examples/lorentz3c_formula.rs`, a flag `--partners {off,only,sum}`): `rg1` prints `g_Y,j` at the 100 fixed points beside the gauge `g_j` and the referee check of `sigma_y_total_l`; `pt` gains the `Sigma^Y` half-trace numbers (8 per point); `test` unchanged plus the partner shell-quadrupole check; `run <1|2|3>` prints `X_Y,j`, `X_F,j`, `X_tot,j`, the volume, the dropped-core estimate; new modes `sphere` (GY-O, GY-B: `G_A`, `G_B,j` at `l = 0` and the six fold points), `rays` (GY-B scaling), `const` (GY-C), `ladder <mu> <level>` with `--partners` for the ladder pieces. New example `lorentz3d_gates.rs` for GY-N1, GY-R2, GY-S1..S3, GY-T2, G3Y, GY-SH and the plants, writing one file per piece to `lorentz3d_runs/gates/`. New tests `tests/lorentz3d.rs` (fast: S1..S3, T2, the free gate, the closing agreement; heavy pieces `#[ignore]`d, resumable, through the scheduler as LORENTZ2 section 9).

GPU lane: the partner integrand ported next to the gauge one, referee `sigma_y_total_l`; its gates CG1Y (the 256 + 64-near-each-singular-point points, `1e-10`), CG2Y (`frame_list()` reproduces LORENTZ2's `Y_A`, `Y_B` at three `k`, `1e-6`).

## 8. Credit

LORENTZ2 section 10 (Wess and Bagger; Groot Nibbelink and Pospelov; Dondi and Nicolai; Kato, Sakamoto and So; Catterall, Kaplan and Unsal), all recalled, not opened.
