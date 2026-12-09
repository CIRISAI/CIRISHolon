I found six blockers, so the stake cannot be frozen as written. Each has a one-pass fix, given below.

All checks ran on CPU under `nice -n 19`. I wrote an independent numpy copy of the `lorentz3.rs` sub-step, vertex, contact and `pol_integrand` conventions; I did not build the Rust or use the GPU. I computed no `Z_E`, `Z_B` or `delta_gamma` on `beat_list()` or `beat_rev_list()`.

The integrated checks ran on lists the stake does not stake: `triple_list`, `control_list`, a two-frame list (orders `[1,2,0][0,1,2]`) and a screw-symmetric periodic list I built. They are exact finite-lattice sums with `q` equal to the grid spacing, so the identities they show hold to rounding. The values themselves are coarse.

**Disclosure for the stake's "seen" sentence:** coarse static-response values now exist in scratch for `control_list` (N=8, q=0.785), which the stake names. Scripts and outputs are in the session scratch space.

## Findings

**B1 (blocker): the scalar vertex is the wrong coupling.** Section 2, "with the list's own vertices (`vertex_phi_l`, ...)".
- **What is wrong:** `vertex_phi_l` is one scalar phase per list, "a scalar potential constant over the whole beat" (`lorentz3.rs:237`). That is the one-field-per-beat coupling of arm B and photon B. The electron's `X_F` integrand puts the scalar link after each frame (`phi_out`/`phi_in` per block in `loop_impl_w`; amendment 1 of LORENTZ-3C, "scalar links after each frame, as the run uses them"). So `Z_E` and `X_F` would come from two different couplings of light.
- **Evidence, two-frame list:** `E2/q^2` with the per-frame vertex was `-6.258`, `-0.4923`, `-0.6609` (j = 0, 1, 2). With `vertex_phi_l` it was `-1.701`, `-0.2975`, `-0.3984`. The ratios are 3.68, 1.65 and 1.66, so no amplitude rescaling maps one onto the other.
- **Evidence, `control_list`:** the ratios are 6.03, 5.35 and 4.70.
- **Evidence, `triple_list`, per state:** the gap between the rescaled `vertex_phi_l` and the per-frame vertex falls as `q^2` (`6.7e-4` at q=0.2, `4.3e-5` at q=0.05). That is the same order as the `q^2` signal that `Z_E` reads.
- **Also missing:** the scalar field's second-order term on a list is not defined anywhere. `contact_phi_frame` is the self-energy's seagull `+(1/2)U`, a different object.
- **Replacement:** "The scalar field is static and sits on every frame's time link, as in the electron's loop. Its first-order vertex is `sum_m vertex_phi_frame(list, m, q, k)`. Its second-order term is `sum_m (-U_list(k))` plus, for every pair of frame slots `i < i'` and `sg = +-1`, `-1` times the list product with `k + sg q` on the entries between the two slots. The referee gains `phi_static_vertex_l` and `phi_static_d2_l`."

**B2 (blocker): the factor of three is missing.** Section 2, "per unit of `e^2` ... `LORENTZ1_STAKE.md`'s `E^(2)` on a list of three frames in place of one".
- **What is wrong:** `E2` on a list is a quasi-energy shift per beat. As written, `Z_E`, `Z_B` and `delta_gamma` come out three times too large. A true `delta_gamma = X_F/3` would then read as ONE-SPEED.
- **Evidence:** on `triple_list`, with the per-frame scalar field and the static link with `contact_pair_l`, the per-state second-order shift is exactly `3.000000000` times the single frame's, for the scalar field and for the transverse `A_a`, at 6 random `k` and at q = 0.3, 0.2, 0.05 and 0.0125. This also answers question 1: the right object is the filled band's quasi-energy shift over one beat. A link that is static over the beat couples correctly through `vertex_spatial_l` and `contact_pair_l`, which include the pairs across frames.
- **Replacement:** "`Z_E^(j) = -E2[phi, q e_j] / (N_f q^2)` and `Z_B^(c) = +E2[A_a, q e_j] / (N_f q^2)`, with `N_f = frame_count(list) = 3`. `delta_gamma(j; a) = (Z_E^(a) - Z_B^(c)) / 2` then carries over from LORENTZ-1 unchanged."

**B3 (blocker): outcome RUNS can never fire.** Section 3's preamble ("a red gate means no staked read is taken"), G-H4, and outcomes 1 and 2.
- **What is wrong:** a red G-H4 is "a gate of section 3 is red", so outcome 1, NOT READ, catches it first. This is the same fault amendment 1 of LORENTZ-3C fixed for CG7b.
- **Replacement:** "G-H4 is a check, not a gate. It decides between RUNS and the outcomes that follow it. Outcome 1 reads: a gate of G-H1, G-H1b, G-H2, G-H3, G-H5, G-H6 or G-H7 is red, or a plant is not caught."

**B4 (blocker): plant P-H1 leaves G-H1 green.**
- **What is wrong:** with the middle sub-step of the middle frame of `triple_list` set to `alpha = 0.5`, the integrand is still exactly odd under `k0 -> k0 + pi`. The outer half-steps on axis 0 give `U(k + pi e0) = -U(k0, -k1, -k2)`. This symmetry is not on the record; LORENTZ-1 names only the shift along axis 2.
- **Evidence:** pointwise, `-6.9936e-3` against `+6.9936e-3`, and likewise at three more points. On a 12³ lattice the planted `E2` came out between `3e-18` and `8e-17` for the scalar field and every `A_a`, with q along axes 0 and 2.
- **Replacement:** "P-H1: `control_list()` in place of `triple_list()` (one frame cycled). G-H1 must fail with `|E2| > 1e-6`." On an 8³ lattice `control_list` gives a scalar `E2` of `0.0848`.

**B5 (blocker): G-H6's axis map is wrong, and P-H4 leaves it green.**
- **What is wrong:** for a static field, the reversed list gives the forward list's response on the same axes, exactly. The reason: `Rv(k) = P(-k)^{-1}`, and putting the scalar link before or after a frame is a similarity transform when the field is static. With "two axes exchanged", a correct instrument fails G-H6 whenever the axes differ. With the correct map, a plant applied the same way in both runs cannot fail G-H6.
- **Evidence:** on the two-frame list and on `control_list`, all 12 entries per list (the scalar field and `A_a` for every `(a, j)`) agree between forward and reversed to every printed digit (11 significant figures).
- **Replacement:** "G-H6: `delta_gamma(j; a)` on `beat_rev_list()` equals the forward beat's at the same `(j, a)` within `2e-6`. This is an exact identity of the static response, so the reversed beat is a certificate and not a second measurement. P-H4: the field on axis `a` read with the vertices of axis `a + 1` in the forward run only."

**B6 (blocker): `b = 2e-5` sits below the instrument's own floor.** Sections 2, 3 and 5. Three parts:
- **(a) Tolerances.** The cubature tolerance is absolute on `E2` (`polarization()` passes `tol * (2 pi)^3` and multiplies by `NORM`). At q=0.05, a tolerance of `1e-6` is `4e-4` in `Z`, twenty times `b`. LORENTZ-1 used `1e-8` to `1e-10` for this integral.
- **(b) The extrapolation.** "Taken to `q = 0` by the last two" is not a defined fit. A two-point Richardson step leaves `-0.0023 D2l` from the `q^2 ln q` term, which is at or above `b` for `D2l >= 0.01`. LORENTZ-1 accepted its four-point against three-point fit only to `1e-4` in `D0`.
- **(c) G-H4's bar.** A log difference at G-H4's bar (`4.2e-4`) still moves `delta_gamma` by `1.5e-4` for each factor of 2 in `q`.
- **Replacement:** "Points `q = 0.4, 0.2, 0.1, 0.05, 0.025, 0.0125`. `Delta(q)` is fitted by `D0 + D2 q^2 + D2l q^2 ln q + L ln(1/q)` on all six points and on the smallest five. `N_gamma = 3 max(|D0(T) - D0(T2)|, |D0(6-point fit) - D0(5-point fit)|)`, with `T = 1e-10` and `T2 = 1e-9` on `E2`. Gate G-H5: `N_gamma <= b/3`. RUNS: `|L|/2 > b / ln(1/0.0125)`."

**S1 (should-fix): G-H1 cannot catch the faults that matter.** G-H1, "the polarisation is the single frame's".
- **What is wrong:** `triple_list` is zero by T1 (and by the axis-0 symmetry in B4) for any integrand that is odd under the shift. That includes a wrong scalar vertex, a missing factor of three and missing cross-frame contacts. Its vacuum is also not the single frame's: "the beat matrix's lower band is the frame's upper band over `0.822` of the zone" (`LORENTZ3_AMEND3.md`).
- **Replacement:** "G-H1 (zero by T1). G-H1b, the certificate: at 20 fixed `(k, q)`, the per-state second-order shift of the frame's lower-band state on `triple_list` is `3.000000000` times LORENTZ-1's single frame, within `1e-9`, for the scalar field and every `A_a`."
- **Evidence that G-H1b bites:** correct, `3.000000000`. With contacts only inside a frame: `3.0041`, `2.0965`, `2.2995`. With no cross-frame scalar second order: `2.9994`, `3.0982`, `3.0687`. With `vertex_phi_l`: `3.0007` at q=0.2. Without the `/N_f`: 1.

**S2 (should-fix): G-H3 cannot be met as written.** G-H3, "on each list ... falls by 4 or more".
- **Exact zero on two lists:** a longitudinal link is exactly pure gauge wherever an axis carries hops of one weight only. That holds on every axis of `triple_list` and on axis 1 of `control_list` (`-9e-17`). There both sides of the ratio are rounding noise.
- **The edge sits on the ideal value:** on the beat, `qhat` for a half hop minus `qhat` for a whole hop is `q^3/32`, so `E2_L` is of order `q^4` and the ideal ratio is exactly 4. A negative next term fails a correct instrument.
- **Replacement:** "G-H3 (a longitudinal static link is pure gauge up to the mixed-weight hops), on `beat_list` and `beat_rev_list` only. `|E2[A_a, q e_a]| / q^2 <= 1e-3 |Z_B^(c)|` at q=0.05, and the ratio between q=0.2 and q=0.1 lies in `[3, 6]`."
- P-H2 (contacts left out) does turn G-H3 red. On `control_list`, `E2_L/q^2` rises from `1.5e-5` to `4.7e-2`.

**S3 (should-fix): G-H2 checks neither the scalar field nor the kernel.**
- **What is wrong:** `ward_residual_l` tests the referee's spatial vertex. It has passed at `1.3e-15` since LORENTZ-3C (CG7). If P-H3 is planted in the kernel's integrand, G-H2 cannot see it.
- **Replacement:** "G-H2 is evaluated on the vertices the kernel exports. It adds `ward_residual_frames` (spatial and temporal, frame-resolved, in the gauge convention of `LORENTZ3_STAKE.md` section 3) at `1e-12`, at 20 fixed `(k, q)` on `beat_list`, `beat_rev_list` and `control_list`. P-H3 must also turn G-H3 red."

**S4 (should-fix): UNLIKE is not physics, and MIXED is avoidable.**
- **Evidence:** on a periodic screw-symmetric list, the three scalar responses were identical (`1.0656853043e+01`), and so were all six `A` responses. A cyclic shift of the frames is a similarity transform when the field is static.
- **Replacement:** "G-H7 (axes): the three `delta_gamma,j` agree within `2e-6`. A failure is a defect: NOT READ. Outcomes 4 to 8 are graded on the mean, with cells `(-inf, -b)`, `[-b, b]`, `(b, X_F - b)`, `[X_F - b, X_F + b]` and `(X_F + b, inf)`." Exactly one then fires, and MIXED goes. P-H5 becomes a planted spread that G-H7 must convict.

**S5 (should-fix): the readout constant.** Section 2, "The difference", and section 7.
- **What is wrong:** `X_F` contains the origin's constant `1/(24 pi^2) = 0.0042217`, which is 20.6 % of it. The constant is readout-dependent: route R says "the readout point [is] put in", and amendment 3 says `X` "belongs to the stated readout point". Moving `p` from 0.8 to 0.81 shifts `X_F` by about `-1.0e-4`, five times `b`. Light's static read has nothing of the kind.
- **Replacement:** "`X_F` is route R's value at the equal-invariant readout `(3, 1.8, 0.8)`, origin constant included. Light's static read has `Z_E` and `Z_B` at one spacelike `q`, the equal-invariant point by construction. `D_j` is also reported against the band part `0.024736`."
- **Also replace "Light in its first band":** "At one loop light's response has no internal photon. The first band constrains only the external `q`, which lies inside `F` on the axes (`q <= 0.4 < pi/3 = 1.0472`; `1.066` is the largest off-axis fold radius, not the fold on an axis)."

**S6 (should-fix): G-H4 and G-H5 have no plants.** CLAUDE.md requires one per gate.
- P-H6: a synthetic `ln(1/q)/(12 pi^2)` added to `Z_E` only; G-H4 must report RUNS.
- P-H7: one tolerance at `1e-4`; G-H5 must fail.

**S7 (should-fix): sentences the sources do not support.**
- **SPEC_L2 outcome (g):** "`SPEC_L2.md`'s certification, outcome (g)" — that spec's outcomes are (a) to (d).
- **The measured agreement:** "about `1e-15`" is not on the record. The record has `5e-21` (Kostelecky–Russell D20), `3e-20` and `1.2e-11` at colliders (`LORENTZ1_RESULTS.md`).
- **"Derivation":** "ONE-SPEED puts a derivation behind the hand" — a matched integral is a run. Replace with "ONE-SPEED is run: the one-loop deficits agree within `b` at the record's readout".
- **The turn:** section 1, "the turn the electron needs is the one light takes with it" — the run reads no turn or kick. Replace with "the electron and light have one one-loop deficit on the beat at the record's readout".
- **Citation:** "`LORENTZ1_STAKE.md` section 3" should be section 4.
- **Newest value:** CLAUDE.md has `0.0205139` converged over six resolutions; the stake uses the fourth resolution's `0.0205138`.

**S8 (should-fix): the two polarisations are averaged away.**
- **Evidence:** on the two-frame list, `Z_B` for `A_1` and `A_2` at `q e_0` differ: `-0.2879` against `-0.2840`.
- **Fix:** report and grade `delta_gamma(j; a)` for both `a`. The difference is the vacuum birefringence, which no symmetry on the record removes on the beat.

**S9 (should-fix): derive the logs and check for symmetries before the run.**
- **The logs:** at nodes other than the origin the walk's speed is not 1, so per node `Z_E` goes as `1/v` and `Z_B` as `v`. RUNS is plausible. Stake the predicted log coefficients of `Z_E` and `Z_B` by hand from the 36 nodes in `geometry/NODES.md` (velocity tensors, and the inversion of the nodes at gap `pi`).
- **The symmetries:** add G-H0, a pointwise scan of the beat's integrand under `k -> k + pi e_a` combined with spin rotations and reflections. `triple_list` turned out to have one that is not on the record (B4). If the beat has one, STILL is a theorem and the run is a certificate.

**Notes.**
- **N1:** because of B5, the reversed beat cannot give an antimatter price for light that differs from matter's. Say so in section 7.
- **N2:** the comparison is QED against QED. The partners' loop on the light side is owed alongside LORENTZ3D's `0.0103789`.
- **N3:** state that `LORENTZ3_FILL` is unset, so the vacuum is the list's own, the same as for `X_F`.
- **N4:** G-H2 says "20 random (k, q)" on "the 3 lists". Use fixed seeds and name the lists; section 2 lists four.

**What I could not check:** any value on the beat (by the rules), the L2 kernel lane, the node velocities in `NODES.md`, and whether the "two axes exchanged" in the electron's reversed-beat check (RG4) is real or comes from the quadrature points. At the second resolution all three axes agree to `6e-9`, so the exchange rests on differences at the `1e-9` level.

## Can it be frozen?

Yes, after B1 to B6 and S1 to S6. B1 to B5 are definitional and fix in one pass. B6 needs two more `q` points and tighter tolerances.

The single weakest point left is the footing. `X_F` is a number with the photon held to `F` and an origin constant set by the readout, 20 % of its value. Light's static response has neither a cut nor a readout. A ONE-SPEED within 0.1 % therefore compares two numbers defined differently, unless section 2 states the equal-invariant matching and reports the band part beside it. Close behind it: on the beat, light's response cannot be cut the way the electron's was, so a residual log (RUNS) may be the most likely outcome. Deriving the log coefficients from the node data before the run (S9) would make that a staked prediction.