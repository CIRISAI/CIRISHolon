# REPORT_CY: the origin contact constant of the selectron-photino loop

Marks: DERIVED, VERIFIED NUMERICALLY, CONJECTURE. Units: raw I = ball or region integral of the readout integrand gd; "units" = I x (2/pi), the 1/(16 pi^2) units of RESIDUE2/3, so that the constant C in X = -[(2 pi)^-3 PV int g + C] equals (units)/(16 pi^2).
Scripts here: loc.py, loc2.py (local form), ball.py (ball test). Raw outputs: ball_out1.txt (coarse angular grid, superseded), ball_Pa.txt, ball_Avg.txt, ball_Pa_j1.txt, ball_Pa_nc96.txt.

## Result

C_Y(kappa, xi, p) = (1/(16 pi^2)) { ln[ kappa^2 / (xi^2 + (3p)^2) ] - 2/3 }.   DERIVED, VERIFIED NUMERICALLY.
The gauge loop's is C_G = (1/(16 pi^2)) { ln[kappa^2/(xi^2 + (3p)^2)] + 2/3 }. The logarithm is the same; the finite remainder has the OPPOSITE sign.
At the stake's readout (kappa, xi, p) = (3, 1.8, 0.8), where xi^2 + (3p)^2 = kappa^2, the logarithm vanishes: C_Y = -2/3 / (16 pi^2) = -1/(24 pi^2) = -0.0042217; C_G = +0.0042217.
X_Y = -[ (2 pi)^-3 PV int_F g_Y d^3 l - 1/(24 pi^2) ] at this readout, i.e. X_Y = -(2 pi)^-3 PV int_F g_Y + 1/(24 pi^2); in general X_Y = -[(2 pi)^-3 PV int_F g_Y + (ln[kappa^2/(xi^2+9p^2)] - 2/3)/(16 pi^2)].
The draft's C_Y = C_gauge is wrong in sign. The origin-averaged arm has the same C_Y (below).

## 1. Derivation (DERIVED)

Local form at l, p, mu -> 0. Per-frame phases: selectron Omega~ = |k| = |p - l| (Omega_P(k) = 3|k|, divided by 3), photino w = |l|, Z_ph -> 1, photino particle projector P_u = (1 - l_hat.sigma)/2 (the axis of M = U_P(l/2)^-2 is -l_hat), electron weight per frame e^{mu_f tau} with mu_f = mu (Z = e^{-3 mu}) for A, 0.6 mu for B. With s = |l| + |p - l|, the continuum limit of the geometric series gives
particle 1/(i s - mu_f), hole 1/(i s + mu_f); the nine chain pairs give the factor 3 per tau, so
Sigma_loc = -6 N = (9/|p - l|) (x - i rho l_hat.sigma)/(rho^2 + x^2), rho = 3 s, x = 3 mu_f (x = kappa mu for A, xi mu for B).
The gauge loop is Sigma_G = (9/|l|) (x - i rho n_hat.sigma)/(rho^2 + x^2), n_hat = (p - l)/|p - l|. So the monopole (scalar) part is the same with the roles of the soft photon |l| and the electron |p - l| exchanged, and the vector part has the photino direction l_hat in place of the electron direction, with opposite sign at p = 0 (n_hat = -l_hat). That is exactly the sign flip of the quadrupole found before. Chain derivatives (A_out, C_in, contact, T2 offset) are degree -1 against degree -3 and drop out of the constant.
A part: out0 = -1/(4 r (r^2 + a^2)), a = kappa mu/6, as the gauge loop (same monopole).
B part: B(l) = (3/(2P)) [f(P) - f(-P)], f(s) = rho_s l_hat_j / (|l - s e_j| (rho_s^2 + xi^2)), rho_s = 3(|l| + |l - s e_j|), P = |p|. Under l -> -l the - term maps to minus the + term, so int B = (6/P) int g_+, g_+ = rho l_hat_j/(2 r2 (rho^2 + xi^2)).
Bipolar coordinates r1 = |l|, r2 = |l - p|, l_j = (r1^2 + P^2 - r2^2)/(2P), d^3 l = (2 pi r1 r2/P) dr1 dr2, u = r1 + r2, v = r2 - r1 in [-P, P]:
int g_+ = (pi/(2P^2)) (1/2) int du dv 3u (P^2 - u v)/(9u^2 + xi^2).
The v-odd term cancels except in the strip u in [2Rc - P, 2Rc + P] where the cutoff |l| < Rc truncates v; there it gives -2P^3/9 (the gauge loop gets +P^3/27 x 3 = the opposite sign because its numerator is (P^2 + uv)). Result: int g_+ = (pi P/12) ln[36 Rc^2/(9P^2 + xi^2)] - pi P/18, so
int B = (pi/2) ln[36 Rc^2/(9P^2 + xi^2)] - pi/3.
Adding int F_A = -(pi/2) ln[36 Rc^2/kappa^2]: I_0^Y = (pi/2) { ln[kappa^2/(xi^2 + 9P^2)] - 2/3 }, and C_Y = I_0^Y/(8 pi^3). Nothing depends on the shape of the exclusion (the quadrupole has zero mean on any cubic-symmetric shape, RESIDUE2 2b).
Both signs trace to one term: the strip, which comes from the sign of l_hat_j versus n_j.

## 2. Checks

Local form against the exact integrand, mu = 1e-4, 8 random directions, r/mu from 0.32 to 52: ratio exact/local in [0.99997, 1.00023]. VERIFIED NUMERICALLY (loc.py).
Local-form integral over a ball by quadrature (mu = 1, kappa = 3, xi = 1.8, p = 0.8): Y: -1.04742 (Rc = 50), -1.04733 (Rc = 200), predicted -pi/3 = -1.04720; gauge: +1.04703, +1.04719, predicted +pi/3. VERIFIED NUMERICALLY (loc2.py).
Exact integrand over small balls, primary arm Pa (offset 0), axis j = 0, p = 0.8 mu e_0, Z = e^{-3 mu}, Z_B = e^{-1.8 mu}. Radial: log-spaced Gauss panels from 1e-4 mu to R with a panel edge at r = |p|; angular: 48 Gauss-Legendre in cos(theta) about e_j times 16 in phi. PV: the same ball with gd^(0) (mu = 0) from eps = 2e-4 up, derivatives by 4th-order stencils with h = r/100. Prediction = PV + I_0^Y with I_0^Y = -1.047198 (raw). Table: regulated ball, and difference regulated - prediction.

| R | mu | regulated (raw) | prediction | difference | units: reg, pred |
|---|---|---|---|---|---|
| 0.05 | 2e-3 | -1.044645 | -1.050176 | +5.5e-3 | -0.6650, -0.6686 |
| 0.05 | 1e-3 | -1.047327 | -1.050176 | +2.8e-3 | -0.6667, -0.6686 |
| 0.05 | 5e-4 | -1.048916 | -1.050176 | +1.3e-3 | -0.6678, -0.6686 |
| 0.03 | 2e-3 | -1.044245 | -1.048270 | +4.0e-3 | -0.6648, -0.6673 |
| 0.03 | 1e-3 | -1.045982 | -1.048270 | +2.3e-3 | -0.6659, -0.6673 |
| 0.03 | 5e-4 | -1.047404 | -1.048270 | +8.7e-4 | -0.6668, -0.6673 |
| 0.02 | 2e-3 | -1.045888 | -1.047674 | +1.8e-3 | -0.6658, -0.6670 |
| 0.02 | 1e-3 | -1.046212 | -1.047674 | +1.5e-3 | -0.6660, -0.6670 |
| 0.02 | 5e-4 | -1.046958 | -1.047674 | +7.2e-4 | -0.6665, -0.6670 |

The difference falls with mu (about a factor 2 per halving), the O(mu ln mu) correction found for the gauge loop (RESIDUE2 2d); the gauge loop on the same machinery (R = 0.05, 0.03, 0.02; mu = 2e-3, 1e-3, 5e-4) gives +7.8e-3, +4.9e-3, +3.4e-3 and +5.3e-3, +4.1e-3, +3.2e-3 against +pi/3. VERIFIED NUMERICALLY. The competing values are decisive: the gauge sign would give +1.047 (difference 2.1), zero would give 0.003.
Quadrature caveat: the 1/|l - p| spike makes the angular rule matter. At R = 0.03, mu = 1e-3 the difference is +2.3e-3 with 48 nodes, +3.5e-3 with 96, and -7.3e-4 with 32 (the coarse 10-node run was off by -4.4e-2). So the quadrature uncertainty is about 2e-3 raw, the same size as the effect being tested; the test fixes C_Y to about 0.3 per cent of 2/3 and no better.
Axis: j = 1 at R = 0.03, mu = 1e-3 gives -1.045982, the same as j = 0 to the digits shown. VERIFIED NUMERICALLY.
Origin-averaged arm: all nine cases that finished (R = 0.05, 0.03 all mu; R = 0.02, mu = 2e-3, 1e-3, 5e-4) are identical to Pa to 1e-6. DERIVED: the leading local form depends only on the photino direction -l_hat, which every construction shares; VERIFIED NUMERICALLY by the table. So C_Y is the same for Pa and Avg.

## 3. What this changes

The partner price is X_Y = -(2 pi)^-3 PV int_F g_Y + 1/(24 pi^2) at the stake's readout, not minus it. Using the draft's C_Y = C_G would have shifted X_Y by 2/(24 pi^2) = 0.0084434, i.e. 0.333 in kappa = -4 pi^2 X, about 40 per cent of the gauge band price X_F = 0.02051.
The dependence off the circle xi^2 + (3p)^2 = kappa^2 rests on the derivation of section 1 alone (CONJECTURE as a run: only the stake's readout, on the circle, was checked against the exact integrand; the local-form quadrature loc2.py also used the on-circle point).
