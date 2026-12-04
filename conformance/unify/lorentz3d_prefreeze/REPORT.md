# REPORT: the photino on the beat (D2), the shift lemma for the partners, and what the algebra forces

Marks: DERIVED (argument in the text), VERIFIED NUMERICALLY (script and digits given), CONJECTURE.
Scripts, all in this directory, pointwise only, no integral over any region: ph.py (the partner loop on any list, 12 photino constructions), test0.py to test10.py.
Sample: 8 points of F, seed 20261203 (numpy default_rng; uniform in the cube [-1,1]^3, kept if 0.25 < |l| < 0.95 and s(l/2) > 0.1, so inside F, which lies in |l| <= 1.066). Shift test uses 6 (Z, P, l) with seed 20261204 (Z = exp(-U[0,0.4]), P in [-0.25,0.25]^3). Derivatives by a 4th-order stencil, h = 1e-3; h = 2e-3, 1e-3, 5e-4 agree to 1e-10.

## Findings

1. The draft's lean (uniform principal cube root, D2a) is NOT screw covariant. VERIFIED. The shift lemma fails by 5.3e-2 in Sigma (6 points), the per-axis readout summed over the three cycled copies differs between axes by up to 3.9e-2 (|sum| about 0.8 to 1.3), and the photino axis changes by up to 0.036 rad when the last frame is moved to the front. The failure is real but small, not O(1); the draft's "O(1)" overstates it. The alike stake would test a small real effect, and the gate would reject D2a.

2. A covariant photino exists and is explicit. DERIVED and VERIFIED. Take the half-momentum walk's own frame factors, inverted, in the order the photino meets them, and pair consecutive elements in time order (call it Pa). Then the shift lemma holds exactly, with the same form as the gauge loop's and no commutator from the photino. Residual 1.0e-15 to 1.8e-15 for all six pairing offsets (6 points). Identity D's analogue holds: max |d_j - T| = 1.1e-12, cycle-summed g_j equal on the three axes to 2.5e-12 (8 points).

3. Two other covariant constructions exist: the origin average of the uniform photino (Avg, residual 1.0e-15) and per-frame squares (Sq, 1.4e-15). Sq has the wrong band: its beat phase differs from w_B by up to 4.9e-3 inside F; it is not the photon's partner. Avg and Pa differ pointwise by 5.6e-4 in g_j (8 points), 5.2e-4 in the axis mean. So covariance does not fix the photino uniquely; the covariant class has at least Pa and Avg.

4. The pairing offset is irrelevant to the readout. VERIFIED. g_j agrees across the six offsets to 1.2e-12, although the full Sigma at Z != 1, P != 0 differs between offsets by up to 2.9e-2.

5. The orientation is forced once the photino is built from the half-momentum walk's frame factors: it must be W_P(l)^{-1} (D3a). Pa on W_P(-l) (Pb) fails the shift lemma by 1.0e-2 and the pointwise D by 7e-4. DERIVED by index counting (section 2), VERIFIED.

6. The node condition T2 holds for every construction, 2.7e-15 at most. DERIVED: for SU(2) transports a_s(n) = <u|T(n)|u> and b_s(-n) = conj<l|T(n)|l> agree term by term, so the particle and hole series sum to -1/2 whatever the transport. T2 does not discriminate between constructions.

7. The draft's electron weight is right and mine was not: it is Z^{-J} (equivalently z^{delta} z^{-tau}), not z^{-tau}. With z^{-tau} the aliasing tie fails at 1e-3 relative. With Z^{-J}, GY-R2 on triple_list holds to 2.3e-13 absolute (scale up to 180) for Ua, Pa, Sq alike. R2 does not discriminate between constructions: on triple_list they coincide.

8. Origin. VERIFIED. At r = 1e-4 along n = (0.3006, -0.5010, 0.8116): r^3 a = -0.2500000, r^3 g_j = (-0.1822357, -0.0617659, +0.2440016) for Ua, Pa0, Pa1, Sq, Avg, Pb0 alike (they differ only at r = 1e-1, by 2e-3). The gauge loop (port.py) gives r^3 a = -0.2500001 and r^3 g_j = (+0.1822357, +0.0617658, -0.2440017) at r = 1e-3. So the partner's degree -3 part is a pure l = 2 harmonic, -(1/4)(1 - 3 n_j^2)/r^3, with the same monopole a as the gauge loop and the OPPOSITE quadrupole. G_A = G_B = -2 and G_delta = 0 are confirmed pointwise. The sum gauge plus partners has no degree -3 term in g_j. The draft's claim C_Y = C_gauge rests on the local form being the gauge's; the quadrupole sign shows it is not the same local form, so C_Y needs its own finite-mu derivation (gate GY-C). CONJECTURE that it differs; not computed.

9. The six face points are not singular for the partners. VERIFIED. At c = (pi/3) e_0, along the axis ray into F, a = -0.41589, -0.34020, -0.33401 at rho = 1e-1, 1e-2, 1e-3 and g = (0.2836, -0.4159, -0.4159), (0.1760, -0.3402, -0.3402), (0.1676, -0.3340, -0.3340) (Ua, Pa0, Avg identical to the digits shown). Along 45 degrees: g_0 = 0.1605 at rho = 1e-3 (Ua), 0.1604 (Pa0). The particle and hole poles cancel at Z = 1, p = 0 (finding 6). The draft's degree -2 is an upper bound; g rho^2 -> 0. The gauge loop keeps rho^2 |g| = 0.0019, 0.0100, 0.0614 on the three rays.

10. No other soft or resonant point in F. VERIFIED on 20274 points (seed 20261205, star-shaped from 0): |1 - e^{-i(Omega_P(-l) + w_B)}| / dist(l, {0, six face points}) lies in [0.2147, 5.9883]; Z_ph >= 0.86603 = cos(pi/6); sin(Omega_P(-l)/3)/|l| >= 0.7359. Near the fold on the body diagonal (radius 1.065571) |g|max = 0.2414, 0.2261, 0.2248, 0.2246 (Ua) as the distance goes 1e-1 to 1e-4: bounded, finite limit.

11. nb = 1 reduces to LORENTZ2. VERIFIED: all constructions on frame_list() equal a Python port of lorentz2::sigma_y_loop and sigma_y_contact to 9e-16 (loop) and 2.2e-16 (contact), 5 random (z, p, l) over the whole zone.

## 1. What is being compared

Beat list L = [B0, B1, B2] in matrix order, B2 first in time. Time slot t = 2 - b; f_t = B_{2-t}(l/2), U_P(l/2) = f_2 f_1 f_0. Yukawa vertex after each slot. Per pair (bo, bi), delta = bi - bo, chains A_out(bo) = B_0..B_{bo-1}, C_in(bi) = B_bi..B_2 at p. The pair term is -2 A_out N_{t(bi)}(delta) C_in with
N(delta) = Sum_J Z^{-J} D_sel(|3J + delta|; k) K(3J + delta; l), k = p - l, D_sel from Omega~ = Omega_P(k)/3 (D1a), and
K(tau) = Z_ph T(tau) [P_u theta(tau >= 1) - P_l theta(tau <= 0)], Z_ph = cos(w_B/6), w_B = 2 Omega_P(l/2).
T(tau) is the photino transport from the in-slot, the product of slot steps Phi_t (inverse for tau < 0), P_u and P_l the eigenprojectors of the beat monodromy M = Phi_{t+3} Phi_{t+2} Phi_{t+1}, eigenvalues e^{-i w_B}, e^{+i w_B}. T(tau + 3) P_u = e^{-i w_B} T(tau) P_u, so the series close:
N_t(delta) = z^{delta} Z_ph/(2 sin Omega~) [ T(r') P_u q^{r'}/(1 - q^3 e^{-i w_B}) - T(-n0) P_l b^{n0}/(1 - b^3 e^{-i w_B}) ], q = e^{-i Omega~}/z, b = z e^{-i Omega~}, r' = delta mod 3 in {1,2,3}, n0 = (-delta) mod 3.
Contact: -3 Z_ph/(2 sin Omega~) U_P(p).
Constructions: Ua uniform principal cube root of W_P^{-1} (draft D2a); Ub the same for W_P(-l) (D3b); Pa pair factorisation of the inverse reversed sequence with offset o; Pb pair factorisation of the W_P(-l) sequence; Sq Phi_t = f_t^{-2}; Avg the average over the three conjugacy classes of the uniform root.

## 2. The shift lemma for the partners

Move B2 to the front: L' = [B2, B0, B1], time order f'_t = f_{t+1}. Write F3 = B2. Chains: for pairs in {B0, B1}, A' = F3(P) A, C' = C F3(P)^{-1}; a B2 out gets F3 U^{-1} A, a B2 in is conjugated as in RESIDUE3 Step 3.

Selectron loop. D_sel depends on k only through Omega_P(k), and U_{L'}(k) = F3(k) U F3(k)^{-1}, so Omega_{L'} = Omega_L. The selectron factor is exactly invariant; all twist sits in the chains. DERIVED. The contact is conjugated exactly: Sigma^c_{L'} = F3(P) Sigma^c_L F3(P)^{-1}, no twist term (U(P) commutes). VERIFIED inside the full residuals below.

Wrap relation. N(delta - 3) = Z^{-1} N(delta) for any photino whose kernel is a function of the elapsed tau and the in-slot only. DERIVED (J -> J + 1). This replaces the gauge loop's M_{d-3} = Z^{-1} U(k) M_d; there is no U(k) because the loop line carries no electron projector.

Photino loop, uniform (Ua). The photino step at slot t is the same matrix for all t, so for L' it is the root of F3(l/2) M F3(l/2)^{-1}-type conjugate, not the same matrix. Hence
Sigma_{L'}(Z, P; l) = F3(P) [ Sigma_L|_{K -> G K G^{-1}} + Delta_Y ] F3(P)^{-1}, G a rotation of the photino axis by the partial transport, not F3(P).
At P = 0 the chains are 1 and G drops out of every trace, so the trace parts agree; the p-derivative of c_j carries the vector part (1/2) tr(sigma_j K) and sees G. The chain derivatives are axis independent because every frame has weight 1 on every axis (dA_out/dp_j = -i bo sigma_j, dC_in/dp_j = -i (3 - bi) sigma_j), so the whole axis dependence of g_j on the partners is (1/2) tr(sigma_j K) times d_{k_j} of the selectron. DERIVED. The covariance fails only there, as measured (finding 1).

Photino loop, Pa. The doubled inverse sequence, in time order, is a_i = f_{(2-i) mod 3}^{-1}(l/2), period 3, and Phi_t = a_{2t+o+1} a_{2t+o}. For L', a'_i = a_{i+2} (the frames rotate by one slot, which is two elements), so Phi'_t = Phi_{t+1}. The photino kernel for the same physical pair of sites is therefore identical, K' = K, with no conjugation. DERIVED. With the wrap relation:

Sigma_{L'}(Z, P; l) = F3(P) [ Sigma_L + Delta_Y ] F3(P)^{-1},
Delta_Y = (Z^{-1} S_{i2} U(P) - S_{i2}) + (Z U(P)^{-1} S_{o2} - S_{o2}) + (U(P)^{-1} S_{22} U(P) - S_{22}),
S_{i2} the pairs with bi = B2, bo in {B0, B1}; S_{o2} the pairs with bo = B2, bi in {B0, B1}; S_{22} the pair (B2, B2). Same Delta as the gauge loop's. VERIFIED, residual 1.0e-15 to 1.8e-15, six offsets. Without the Z^{-1}, Z factors the residual is 0.26; with plain conjugation 1.9.

The orientation matters. For W_P(l)^{-1} the photino meets the frames in the reverse of the electron's order, so its element sequence has a'_i = a_{i+2}, matching the slot rotation. For W_P(-l) the element sequence is electron-aligned, a'_i = a_{i+1}, and no pairing of two elements per slot can follow the one-slot rotation. DERIVED. Pb: residual 1.0e-2.

Identity D's analogue. The relabel Sigma_{L'}(pi p; pi l) = R Sigma_L(p; l) R^+ holds for every list-built construction (VERIFIED for the gauge loop in RESIDUE3; the partner constructions are built from the list the same way). With the shift lemma, steps 4 of RESIDUE3 go through verbatim:
b_{j+1}(pi l) - b_j(l) = T(pi l), T(l) = (1/2) tr[S_{o2} - S_{i2}] at Z = 1, P = 0, and
a_{L'}(l) - a_L(l) = T(l) (VERIFIED, e.g. 6.864e-4 = 6.864e-4, -1.07e-6 = -1.07e-6; six points). sum_n T(pi^n l) = 0 to 1.1e-15 (four points). So on any pi-invariant region, including F and the spherical PV exclusion, the three axes agree. This holds exactly for Pa, Avg, Sq; it fails for Ua, Ub, Pb at the pointwise level.

| construction | shift lemma residual | max abs d_j - T | cycle-sum spread of g_j | T2 |
|---|---|---|---|---|
| Ua (draft lean) | 5.3e-2 | 1.2e-2 | 3.9e-2 | 1.8e-15 |
| Ub | 6.6e-2 | 8.3e-3 | 3.0e-2 | 8.5e-16 |
| Pa, offsets 0..5 | 1.0e-15 to 1.8e-15 | 5.5e-13 to 1.3e-12 | 1.9e-12 to 2.5e-12 | 2.7e-15 |
| Pb, offsets 0, 1 | 1.0e-2, 1.2e-2 | 7.0e-4 | 3.2e-12 and 3.7e-12 | 2.6e-15 |
| Sq | 1.4e-15 | 7.3e-12 | 1.6e-11 | 2.5e-15 |
| Avg | 1.0e-15 | 6.2e-13 | 1.1e-12 | 9.6e-16 |

Pb is an odd case. Its cycle sums agree between axes to 3.7e-12 although the pointwise lemma fails. CONJECTURE: the three cycled images of an electron-aligned pairing run through the three pairing alignments, which is the origin average. Not proved; do not rely on it.

Per-point cycle sums S_j (j = 0, 1, 2), point 0 = (0.675599, 0.200693, -0.627337):
Ua  (-0.87816022, -0.87255355, -0.87526368); Pa0 (-0.87688098 on all three); Avg (-0.87532582 on all three).
Point 2 = (-0.168127, -0.516534, 0.496361): Ua (-0.84783637, -0.87229462, -0.86022618); Pa0 -0.86007776 on all three.
Points 1 to 7 are in the transcript of test5.py (same layout).

## 3. The three checks

(a) Origin: finding 8. Same leading term for every construction. (b) nb = 1: finding 11; also GY-R2 on triple_list, finding 7. (c) F: findings 9 and 10. Every construction passes (a), (b), (c); they are not discriminated by these.

## 4. D1, D3, D4

D1, selectron clock: not forced. Any selectron whose propagator depends on k through Omega_P(k) is shift invariant (DERIVED), so covariance allows the frame clock and the beat clock. The frame clock is selected only by the GY-R2 tie to the single frame (finding 7), which the draft already demands.
D3, W_P^{-1} versus W_P(-l): forced to W_P^{-1} only if the photino is built from the half-momentum walk's frame factors in pairs (findings 5). Not forced otherwise: T2 holds for both, the band phases differ by at most 5e-4 inside F (th(Ub) - w_B, 8 points), and Ub/Ua are both non-covariant.
D4, vertex sites: not forced beyond this: the vertex set must be the same at every slot (after each frame, or before each frame) to be rotation invariant; one site per beat picks a slot and is not invariant (CONJECTURE, counted, not run). The "before the frame" placement was not tested.

## 5. Gates for the freeze

1. Shift lemma, 20 fixed (Z, P, l), Delta_Y with the Z^{-1}, Z factors: residual <= 1e-12 for the chosen construction; plant Ua must fail it (5e-2 here).
2. Cycle-summed per-axis g_j at 8 points of F, seed 20261203: spread <= 1e-10; plant Ua must fail (3.9e-2).
3. T2 <= 1e-13 max(1, 1/sin Omega~) at 1000 l; passes for all, gives no discrimination.
4. nb = 1 against lorentz2 sigma_y: <= 1e-13 (9e-16 here).
5. R2 on triple_list with the Z^{-J} weight: <= 1e-10 (2.3e-13 here); a plant with z^{-tau} must fail it (1e-3 relative).
6. Origin: r^3 a -> -1/4, r^3 g_j -> -(1/4)(1 - 3 n_j^2) at r = 1e-4, five directions, to 1e-6.
7. Face points: |g| bounded to rho = 1e-3 on three rays; scan ratio >= 0.2 as in finding 10.
8. Open before the freeze: C_Y (the origin constant) cannot be taken equal to the gauge constant, finding 8.
