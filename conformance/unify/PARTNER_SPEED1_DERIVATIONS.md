# PARTNER-SPEED-1: the redraft's derivations, where they stand

The review (`partner_speed1_prefreeze/REVIEW.md`, REDRAFT) asks for derivations before the stake can freeze. Ordered by
the lead, 2026-12-14. Three are landed; three are owed, and the stake does not freeze until they are.

## Landed

1. **The mass the read uses (B1).** The compounded `K_b = 1 - prod_s (1 - lambda p_s)` (the tier PL's `pl_kb`,
   `CompoundKeep.lean`), the carrier HAND-8 reads light against the electron on. `PartnerTrace.partner_frame` holds at
   every angle, so the selectron's frame on it is `2 cos omega cos K_b`. HAND-5's and HAND-6's numbers
   (`0.0213699295`, `0.034147230`, `d = +0.0127773`) are the first-order regime, `m = lambda G / 3`; they are stated
   beside and not summed with the partner parts. The line's own prices on `K_b` are HAND-8's (its chain on the card);
   `d_tot = d_HAND8 + delta_gamma^phi - delta_f^Y`, every part on `K_b`.
2. **The beat photino (B4).** Route R's photon W has frame phase `w_f = w_B / 3`, `w_B = 2 asin sqrt(1 - s^2)`,
   `s = (1/2) Re tr U_beat(l/2)`, propagator `1 / (4 sin(w_f / 2))`, on region F. Its partner is the frame walker with
   eigenphase `w_f` on the axis of `U_beat(l/2)` (the photon at half momentum, as LORENTZ2's photino is
   `U(l/2)^2`), and pairing it with the photon by LORENTZ2's identity fixes its weight:
   `lean/CIRISHolon/PartnerBeat.lean`, `photino_norm`, `photino_Z_unique`: `Z = cos(w_f / 2) = cos(w_B / 6)` (zero
   errors; the planted `1 / (2 sin(x/2))` refused). Restricted to F with the photon.
3. **Two selectrons and their vertex (F1).** `PartnerTrace.partner_frame`: the carrier's spin trace is `2 cos omega` times
   the mirror mixing, its Hermitian part `2 cos omega cos K_b` times the identity on the two blocks: two degenerate
   complex scalars, one per block. The Yukawa vertex is block-diagonal, `sum_b phi_b* lambda^T eps psi_b` (each block's
   selectron with that block's spin doublet), a 4x4 vertex; light's selectron loop carries the factor `2`, one per
   block. The external state is HAND-5's (HAND-8's) projector `Q`, and the vertex sits after the full `W(p)` (F2).

## Owed before the freeze (each a derivation, then a gate)

4. **The selectron's gauging on the carrier (F3): the algebra landed, the numbers host owed.**
   `lean/CIRISHolon/PartnerGauge.lean` (zero errors; planted sign refused): the selectron doublet's frame
   `K[A] = (1/2)(tr_spin W[A] + h.c.)` on momentum and the mirror index; its vacuum energy `E_S[A] = Σ_k tr arccos(K[A]/2)`
   with the normalisation fixed by the free multiplet's mode-by-mode cancellation (`vacuum_cancels`: `2 Φ - 2 Φ = 0`);
   gauge phases pass through the spin trace (`spinTrace_phase`), so the selectrons' Ward identity and light's
   masslessness follow from the word's. The seagull is `K`'s second-order term `(1/2)(tr_spin V2 + h.c.)`; the
   second-order energy is `Σ_k f'(κ_k) tr K_2(k) + Σ_{k,±} f'[κ_k, κ_{k±q}] tr(K_1 K_1†)` (Daleckii and Krein),
   `K_1(k±q ← k) = (1/2)(tr_spin OUT_± + (tr_spin BACK_±)†)`, with `V2`, `OUT`, `BACK` HAND-5's section 3.5 on HAND-8's
   F3 mass. Owed: the numbers host, a port of the HAND-5/HAND-8 light point's vertex matrices (`holon_kernel_ref::hand5`
   with HAND-8's F3 functions) carrying the three gates pointwise (the cancellation at `A = 0`, a pure-gauge link, light
   massless at `q -> 0`) with their plants.
   **The statement that does not close (2026-12-14).** `K[A]` carries the spatial links and not the scalar potential:
   a uniform potential `V` puts `e^{-iV}` on the word's frame, so `K = 2 cos Phi cos V` and the selectron's phase is
   `arccos(cos Phi cos V)`, which moves only at second order (`1.00003210` at `Phi = 1`, `V = 0.01`), where a charge in a
   potential moves to `Phi + V` and `Phi - V` (`1.01`, `0.99`; `partner_scale/TIME_COMPONENT.txt`). The selectron's
   scalar potential must enter as time links in LORENTZ2 T1''s pencil `L(zeta) = Phi_V zeta + Phi_V* / zeta - K`, whose
   zeros are `V +- omega`, with the vacuum energy taken over the positive-Krein-norm modes. Owed before item 4 closes:
   the second-order static energy of that pencil (a quadratic-eigenvalue perturbation with the Krein norm) on the
   carrier, in the normalisation `vacuum_cancels` fixes, and its gate against the word's scalar response at `q -> 0`
   (G-W9's uniform-potential charge).
   **The time component, closed (2026-12-14; `lean/CIRISHolon/PartnerTime.lean`, zero errors, plant refused).** With
   LORENTZ2's time links the pencil's zeros are `V +- omega` exactly (`pencil_zero`), of opposite Krein norm
   (`krein_opposite`), and the vacuum `(1/2)(theta_+ - theta_-)` is unmoved by a uniform potential at every order
   (`vacuum_uniform`). **The second-order formula (committed before its host).** For `V(x) = 2 V0 cos(q.x)` and the
   pencil `L(theta) = Phi_V e^{i theta} + Phi_V* e^{-i theta} - K`, `L0 = 2 cos theta - kappa_k`, `L1 = 2 V sin theta`,
   `L2 = -V^2 cos theta`; a mode at `k` with `theta_0 = +-omega_k` moves at second order by
   `theta_2 = -[<L2> - <L1 R L1>] / <L0'>`, `R = (2 cos theta_0 - kappa)^{-1}` on `k +- q`, `<L0'> = -2 sin theta_0`. Its
   vacuum per selectron, `(1/2)(theta_2(omega) - theta_2(-omega))`, is
   `E2(k; q) = -V0^2 [cot omega_k + 2 sin omega_k sum_+- 1/(kappa_k - kappa_{k+-q})]`, and on the zone (shifting the
   second sum by `-+q`, `divided_cot`) the same integral as the pair form
   `E2_sym(k; q) = -V0^2 [cot omega_k - (1/2) sum_+- cot((omega_k + omega_{k+-q}) / 2)]`, zero at `q = 0` pointwise
   (`pair_form_uniform`), the charged scalar's pair creation in the continuum (`pair_form_continuum`). On the carrier
   `kappa_k = 2 cos Phi_k`, `cos Phi = s cos K_b` (`s` the beat's half trace, `K_b` HAND-8's F3 at strength one), two
   selectrons: per unit of the word's `phi` (`V = 3 phi`), `I_phi^sel(k; q) = 18 E2_sym(k; q) / V0^2` (the second review's
   F1; `2 E2_sym / V0^2` is per unit of `V`).
   Earlier wording of this item, kept for the record: At `q != 0`, `E[A]` and `U[A]` do not commute, so `K[A] = (1/2)
   (tr_spin W[A] + h.c.)` is not proportional to `1` on the mirror index; the time component enters LORENTZ2 T1''s
   pencil with the Krein norm and the charge `e^{-3 i phi}` a beat. To write: `K[A]` to second order in `A`, the
   seagull, the Ward identity (a G-W3-type gate) and light massless with the seagull in (a G-Z5-type gate).
4b. **The link half, closed (2026-12-14; `holon-kernel-ref/examples/partner_link.rs`, on HAND-5's and HAND-8's referee
   from ca3eb207 with `vertices5f` added).** G-K0: `K0 = kappa 1` at 500 points (residual 0; `kappa = 2 s cos K_b` to
   4.4e-16; P-K0 convicts at 3.3). G-CHARGE: a uniform scalar is the phase `-i c` on the word's frame with `c = 3` a beat to
   1e-15 (the selectrons' time links carry `V = 3 phi` a beat). G-WARD pointwise: `K1(q=0) = -d_a kappa`,
   `K2(q=0) = d_a^2 kappa` to 2.3e-7 at 600 checks (P-WARD, the mass undressed, convicts at 2.7). G-MASSLESS: with these the
   `q -> 0` integrand is `(arccos(kappa/2))''`, zero on the zone; the grid's zone mean falls as the origin cone's error
   (-2.22e-3, -1.12e-3, -4.92e-4, -2.20e-4 at N = 16, 24, 32, 48).

5. **The scalar cone's origin constants (formula committed before its host).** Near the origin the selectron is the
   continuum complex scalar with `omega = 3|k|` a beat, `kappa = 2 - omega^2`, `f'(kappa) = -1/(2 omega)`,
   `f'[kappa, kappa'] = -1/(2 omega omega' (omega + omega'))`, the time link `V = 3 phi`, the link vertex
   `K1 = 9 (2k + q)_a`, `K2 = -18`, two selectrons. In HAND-6's normalisation (`-q (I_phi,even - I_phi,0)/6 -> Phi_E`,
   `q (I_A,even - I_A,0)/6 -> Phi_B`, `u = k/q`, `u' = u +- e`):
   `Phi_E^sel(u; e_a) = 1/|u| - sum_+- 1/(|u| + |u'|)`;
   `Phi_B^sel(u; a, e_j) = u_a^2/|u|^3 ... ` written exactly as `n_a^2/|u| - sum_+- u_a^2 / (|u| |u'| (|u| + |u'|))`
   (`j` orthogonal to `a`); the longitudinal `Phi_L^sel(u; a) = n_a^2/|u| - sum_+- (u_a +- 1/2)^2 / (|u| |u'| (|u| + |u'|))`,
   `u' = u +- e_a`. The electric log's coefficient is half the word's (mean `1/12` against `1/6` on the sphere): the
   complex scalar's share of the running against a two-component fermion's, `1/3` against `2/3`.
   `C_O^sel = lim_U (2 pi)^-3 int_{|u|<U} [Phi_E^sel - Phi_B^sel] d^3u`, `C_long^sel = lim_U (2 pi)^-3 int Phi_L^sel`; the
   host reproduces the word's `C_O = -1/(40 pi^2)` and `C_long = 1/(30 pi^2)` from HAND-6's forms as its gate.
   Earlier wording of item 5:
5-old. **The scalar cone's origin constant (B5).** The continuum massless complex scalar's static responses on the sphere,
   in HAND-6's normalisation of `S`, giving `C_O^phi` and `C_long^phi` as HAND-6's survey gave `-1/(40 pi^2)` and
   `1/(30 pi^2)`; its forms `Phi_E^phi`, `Phi_B^phi` and the origin's mean (the scalar cone is not covered by
   `ConeCount.origin_cancels`). Needs item 4's normalisation.
6. **The Yukawa loop on the beat, closed (2026-12-15).** The four placements of the Yukawa step (once a beat or in each
   frame; the selectron, the loop's boson, counted in beats or in frames; the photino a fermion line of unit residue
   either way) scale the local form by `1, 3, 9, 27`, its logarithm with it (`PARTNER_YUKAWA_FORMS.md`, committed alone,
   78f1274e). Both targets, set before the comparison as closed forms, give `27`: Route R's gauge loop on the beat
   (coefficient `1` of `ln[kappa^2/(xi^2 + (3p)^2)]`, RESIDUE3) under LORENTZ2's continuum equality (section 3, Feynman
   gauge, single frame, the vertex after the frame), and LORENTZ2's single-frame loop carried to three frames
   (`PartnerYukawa.carry_to_beat`). Exactly one placement passes (`PartnerYukawa.forced`, zero errors, plant refused):
   **the Yukawa step acts in each frame, and the selectron is counted in frames**, the count of Route R's gauge loop.
   With it the Yukawa loop's local form is the gauge loop's with the routing swapped (the boson's normalisation and the
   fermion's direction exchanged between the lines `l` and `l - p`), and the origin's constant, by RESIDUE3's bipolar
   integral with the cutoff now on the selectron's line, turns the strip's sign: **`C_0^Y = -2/3 + ln[kappa^2/(xi^2 +
   (3p)^2)]`, so `-1/(24 pi^2)` at the readout, the gauge loop's `+1/(24 pi^2)` with its sign turned** (host
   `yukawa_origin.mjs`: the gauge routing reproduces RESIDUE2's `2/3`, `2.0530`, `0.0789`; the Yukawa routing converges
   on the closed form, residuals `3.5e-4`, `8.7e-5`, `2.0e-5` at three quadrature orders, 651bae29). The infrared gates
   follow from the local form: its logarithm is the gauge loop's (G-IR(i), coefficient `1/(8 pi^2)` in `A`) and cancels
   in `A - B` (G-IR(ii), the cutoff's `ln Rc` with opposite signs in `A` and `B`). Not reached by the hosts: the word's
   pole shift on a massive carrier with both loops against PARTNER-READ-1's exact zero.
   Earlier record of item 6 (the stop), kept:
6-stop. **The Yukawa loop's Route R origin constant: where it stops (2026-12-15).** The gauge loop's constant is derived on the
   record from Route R's local form at the origin (`lorentz3c_runs/geometry/RESIDUE2.md` 1a, `RESIDUE3.md` section 2):
   `Sigma_loc = -18 alpha + 18 beta n.sigma`, `alpha = -x/(2w(rho^2+x^2))`, `beta = -i rho/(2w(rho^2+x^2))`, `w = |l|` the
   photon's phase a frame, `rho = 3(|l| + |l-p|)`, the block-summed Ward vertices `Phi = -3i`, `S_a = 3i sigma_a` (one
   vertex in each of the beat's three frames), giving `(2/3 + ln[kappa^2/(xi^2 + (3p)^2)])/(16 pi^2)`. The same steps on
   LORENTZ2's Yukawa loop give `Sigma_Y,loc = -2 n_V [ (1 - lhat.sigma)/2 c_u + (1 + lhat.sigma)/2 c_l ]` with
   `c_u,l = 1/(2 Om (-x +- i rho))`, `Om = 3|l-p|` the selectron's phase, `lhat` the photino's axis, and `n_V` the square of
   the block-summed Yukawa vertex. **The statement that stops it:** LORENTZ2's Yukawa vertex is defined on the single
   frame ("one site, one frame", the first-order term of `exp(-i H_Y)`); on the beat the selectron is a beat object (its
   frame is the beat's spin trace, `PartnerTrace`) while Route R's word and photon lines carry a vertex in each frame. The
   record does not say whether the Yukawa step acts once a beat (with the selectron's beat frame, `n_V = 2`) or once in
   each frame (`n_V = 2 x 9 = 18`, the gauge loop's count), and the constant scales with that choice by a factor `9`;
   the photino's normalisation (a frame object paired with photon W, `Z = cos(w_B/6)`, or a beat object `U_beat(l/2)^2`)
   moves it by the frame's `3` again. The ruling it asks, one sentence: where in the beat the Yukawa step acts and in
   which time the photino is counted. With the ruling the local form, the bipolar integral and the gate against the
   gauge loop's routing are arithmetic of RESIDUE3's kind.
   Earlier wording of item 6:
6-old. **The Yukawa loop's Route R origin constant (B5).** The photino-selectron loop's constant on F, beside the electron's
   `1 / (24 pi^2)` (in the continuum `Sigma_Y = Sigma_gauge` for a Weyl fermion, LORENTZ2 section 3: to be derived on
   F, not assumed), with the infrared gates G-IR(i), (ii) on the beat (F4).

## Sizes by the record's analogues (for the tier's contract, once 4 to 6 fix the forms)

- Light's selectron line in HAND-6's layout: the read `1.27e9` calls (`N = 288` with its ball), the checks `1.47e9`, the
  step-halved line `0.90e9`: about `3.6e9` point calls, two scalars in one point.
- The electron's photino-selectron line by Route R on F: level 3 `6.0e7` rule points, level 4 about eight times that.
- On the processor at tier PL's measured rate (about `1e6` integrand points a second a thread for its integrand, this
  session's quadrature: `166,000` points in under a second) the electron's line at level 3 is within reach (minutes);
  light's line is not (about `3.6e9` heavier points: hours to days on two threads), so light's part is the card's.
