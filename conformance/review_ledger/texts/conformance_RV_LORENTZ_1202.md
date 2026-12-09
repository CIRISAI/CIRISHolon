<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T17:49:50.885Z
[SendMessage to team-lead] Review of campaigns 44, 64, 68, 69 (read-only; nothing built or edited).

SUMMARY
1. 44: the records already close three of the five routes on this walk (partners add, the photon family has no zero, an isotropic walk still fails at -4.690). The one unpriced route is a step with a symmetry exchanging the frame axis with a cell axis; a tuned bare speed works at one loop but is pure fine-tuning.
2. 68: one figure in the campaign's own text is wrong. E7 has no representation of dimension 2 to 32 (its smallest is 56), so GROUP-1's "30 groups that have one" should be 29. Every other figure recomputes.
3. 69: the walk's shift maps to kappa_tr - (4/3) c_00 = -1.99e-2, on the photon-decay side, whose bound is -5.8e-12 (from memory, unverified). Photons above about 5 MeV would decay to pairs.

CAMPAIGN 44 (LORENTZ2)
Status: genuinely open; unfavourable as it stands. kappa = -6.5584, c_e - c_gamma = -6.5584/(105 pi) = -1.988e-2 (computed here; matches conformance/unify/LORENTZ2_RESULTS.md).

(a) Supersymmetry. Closed negative on this walk. The Yukawa part is 0.0885434, 1.141 times the gauge part and of the same sign (LORENTZ2_RESULTS.md, K1/K2 HIT). The Groot Nibbelink and Pospelov theorem needs a supersymmetric regulator, and LORENTZ2_STAKE.md section 4 says the walk keeps only the free multiplets. No cheap test remains.

(b) Tuned counterterm. The walk has no bare-speed parameter. `lorentz.rs` exposes only `rho` (which leaves the photon's S1 term, and so its k -> 0 speed, fixed), the walk choice, and the Yukawa placement (7 %). LORENTZ1's scan is already the test of the one available knob: kappa runs -2.80 to -9.61 with no zero. Smallest test: a factor on S1 in `photon_omega`, set to about 1 - 2(1.99e-2) = 0.960 (computed here), and `gauge_part` rerun. It will give zero by construction, but it must hold to 1e-11 or better, per species (each shift scales with that species' charges) and per loop order. That is the Collins et al. fine-tuning objection, not an answer.

(c) Random or dynamical lattice. The record already answers the rotational half: the Cayley arm has zero anisotropy and kappa = -4.690 (LORENTZ1_RESULTS.md). Isotropy in space does not equalise the speeds; the breaking is between the frame axis and the cell axes. A spatially random grid with a universal frame keeps that. Only sprinkled discreteness (Dowker, Henson and Sorkin, cited in PRIOR_ART.md:115) avoids it, and it has no frames. No existing code.

(d) Tree-level dispersion. Harmless. Expanding cos(omega) = cos k1 cos k2 cos k3 (computed here): omega^2 = k^2 - (1/3) sum_{i<j} k_i^2 k_j^2 + O(k^6). It is isotropic at order k^2 and exact along the axes. The first anisotropy is order k^4: a relative shift of -k^2/18 on the body diagonal. At 1 PeV with a 3.53-Planck cell that is (1e6 x 3.53 / 1.22e19)^2 / 18 = 4.6e-27. The photon is the same walk at half momentum (stake section 1), so both tree speeds are 1. Smallest test: one unit test on `omega()`'s Taylor coefficients.

(e) Renormalisation-group flow. Too slow by about two orders in the exponent. From the Planck mass to the electron mass is ln(1.22e19 / 5.11e-4) = 51.5 e-folds. With alpha/pi about 3e-3 and an order-one coefficient (from memory, unverified) the suppression is exp(-0.16) = 0.85; the need is 1e-9 = exp(-20.7). The frame has no strongly coupled sector over those decades. The records agree: the logs cancel in A - B_j (gate G-IR(ii)), so kappa is a cutoff-scale constant.

Unpriced route: on a Euclidean hypercubic lattice the 90-degree rotations mixing time and space allow only one rank-2 invariant, so no speed difference arises at any loop without tuning (standard lattice gauge theory; from memory, unverified). OBJECT.md:253 already names "the time-symmetric grid". Smallest step: a null control, a 4D-symmetric fermion (sum of sin^2 k_mu) and photon (sum of 4 sin^2(k_mu/2)) through the same A - B_j readout, staked at kappa = 0. Needs a small new integrand (a Euclidean frequency integral in place of the residues). The cost to state: that step is not strictly one cell per frame.

Frame primitives: frames with one cell per frame supply (d) and, if the step is made symmetric between frame and cell axes, the unpriced route. The cell width of 3.5 Planck lengths only rescales the suppressed k^4 terms by 12.5; kappa is dimensionless and unmoved. The growing horizon makes the grid dynamical but keeps a preferred frame, so it does not supply (c). The partners exist in the unification lane, but the walk's regulator breaks (a).

CAMPAIGN 64 (inputs)
Status: needs outside sources, but no digit is likely to move. `frame.rs:14-17` says the constants were typed from memory. Against CODATA 2018 (from memory, unverified) the Planck length 1.616255e-35, time 5.391247e-44 and mass 1.220890e19 match to every typed digit. The megaparsec 3.0857e22 is 7e-6 high against 3.0856776e22 (computed here). The G uncertainty of 1.1e-5 is far below H0's 0.8 %. Smallest step: a table with CODATA 2022, Planck 2018 (H0 = 67.4, Omega_Lambda = 0.685) and NuFIT 6.0 (7.49e-5, 2.513e-3; FRAME_JOIN1_STAKE.md:34 says secondary quotations) opened in their primaries.
Contradiction found: CELL1_RESULTS.md:72 uses N_P = 1.0240e61; FRAME_JOIN1_STAKE.md:11 uses 1.026028e61.

CAMPAIGN 68 (arithmetic, all computed here)
Status: answered, with one error.
- kappa alpha/pi: 6.5584/329.87 = 1.988e-2. OK.
- Meson: 3.8648 x 0.96351 = 3.7238. OK.
- Cell: 2 sqrt(2.635) = 3.246, 2 sqrt(3.445) = 3.712 (CELL1_RESULTS.md:65-66). OK; the campaign's "2.63" is rounded.
- Joining: 3.336e65 / 1.686e4 = 1.979e61; over 1.026e61 gives 1.929. OK.
- 3/N^2 = 2.850e-122 per cell^2 = 1.09e-52 m^-2. OK.
- Horizon: 1.026e61 x 1.616255e-35 m = 1.658e26 m = 17.5 billion light-years; times sqrt(0.685) = 0.8276 gives 14.5. OK.
- GROUP-1: WRONG. GROUP1_RESULTS.md:9-10 lists E7 among the 30 groups with a representation of dimension 2 to 32. The record's own line 66 uses E7's 56 as an out-of-census plant. The count is 29, with E7 and E8 both having none. High confidence. Smallest step: print the per-group counts from the census test and confirm 132 has no E7 row.

CAMPAIGN 69 (the coefficient)
Status: needs one outside source opened (Hohensee et al., arXiv:0809.3442).
With c_gamma = 1 - kappa_tr and c_e = 1 - (4/3) c_00 (from memory, unverified), the walk gives kappa_tr - (4/3) c_00 = -1.99e-2. The 1.2e-11 the pages cite is the opposite-sign (vacuum Cherenkov) side; the walk's side (photon decay) is -5.8e-12 (from memory, unverified), a factor 3.4e9. Kinematically, the photon decays above m sqrt(2/delta) = 0.511 MeV x 10.0 = 5.1 MeV (computed here). The 3e-20 is an astrophysical bound on the same isotropic combination. Separately, the split walk's per-axis spread (0.1783 - 0.1582) x 4 pi/105 = 2.4e-3 maps to the anisotropic c_jk, which have far tighter bounds; the Cayley gauge part has none.
Smallest step: one sentence on the scientists page naming the combination, its sign and the 5 MeV threshold.

=== 2026-12-02T17:49:58.942Z
The review of campaigns 44, 64, 68 and 69 has been sent to team-lead. It was read-only: nothing was built, run or edited.

- **Campaign 44 (Lorentz):** still open and unfavourable. The existing records already close three of the five routes on this walk:
  - **Supersymmetry:** the partners add to the slowing, giving `kappa = -6.5584`.
  - **Tuned counterterm:** the photon family has no zero on its stable interval, and the walk has no bare-speed parameter to tune. A tuned photon speed of about 0.960 would work at one loop, but only as fine-tuning per species and per loop order.
  - **Random lattice:** the isotropic Cayley walk still gives `kappa = -4.690`, so restoring rotational symmetry does not equalise the speeds.
  - **Tree-level dispersion:** harmless. The first anisotropy is at order k^4, about 4.6e-27 at 1 PeV with a 3.53-Planck cell.
  - **Renormalisation-group flow:** too slow by about two orders in the exponent (suppression about 0.85 against the 1e-9 needed, using an order-one coefficient from memory).
  - **Unpriced route:** a step symmetric between the frame axis and a cell axis, which `OBJECT.md:253` already names as the "time-symmetric grid". The smallest test is a null control through the same readout, staked at `kappa = 0`; it needs a small new integrand.
- **Campaign 68 (arithmetic):** one error found. `conformance/unify/GROUP1_RESULTS.md:9-10` counts E7 among the 30 groups with a representation of dimension 2 to 32, but E7's smallest is 56, so the count should be 29. The other six figures recompute correctly.
- **Campaign 69 (the bound):** the walk's shift maps to `kappa_tr - (4/3) c_00 = -1.99e-2`, the photon-decay side. Photons above about 5.1 MeV would decay to pairs. The bound on that side is `-5.8e-12` from memory, not the `1.2e-11` the pages cite; Hohensee et al. (arXiv:0809.3442) needs opening to confirm.
- **Campaign 64 (sourcing):** the constants in `engine/crates/holon-closure/src/frame.rs` match CODATA 2018 from memory to every typed digit, so no result is likely to move; the primary tables still need opening. One inconsistency: `conformance/unify/CELL1_RESULTS.md:72` uses `N = 1.0240e61` where `conformance/omega/FRAME_JOIN1_STAKE.md:11` uses `1.026028e61`.

