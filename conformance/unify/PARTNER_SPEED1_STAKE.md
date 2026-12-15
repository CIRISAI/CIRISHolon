# PARTNER-SPEED-1 stake (redraft for the second review): light's price against the electron's with the partners in the loops

witness: `CIRISHolon.PartnerSpeed.slope_positive` (`lean/CIRISHolon/PartnerSpeed.lean`): the partner pair's cancellation
with its contact holds at the pole (`PartnerLoop.partner_loop_zero`) and not in the residue, so the speed difference
with the partners is not fixed by an identity of the integrands and is read here. Spine also `StraightLine.step2`
(three frames one beat), `PartnerTrace.partner_frame` (the selectrons' frame `2 cos Phi` on the carrier, at every angle
of the read), `PartnerGauge.vacuum_cancels` and `spinTrace_phase`, `PartnerTime.pencil_zero` and `vacuum_uniform`,
`PartnerBeat.photino_Z_unique`, `PartnerYukawa.forced`, `ConeCount.origin_cancels` (a fermion-cone theorem; the scalar
cone's origin is gated here on its own). Campaigns 44 ("the partners' loop on the beat", owed) and 87. The first draft
(`f3d83fe2`) had one review, REDRAFT (`partner_speed1_prefreeze/REVIEW.md`); every item is answered below ("What the
first review changed"). The derivations are `PARTNER_SPEED1_DERIVATIONS.md` items 1 to 6, each with its host and gates.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-HOMOG. M-HOMOG: "local" names the integrand's form at the origin (RESIDUE2 1a), not a homogeneity claim; the carrier is read over the whole zone and region F. M-BARE-CHARGE: the selectrons carry the word's charge,
`c = 3` a beat (G-CHARGE); no charge is read. M-LOOP-BLIND: "loop" is a one-loop self-energy or static response, a sum
over the zone; the values are the observables, each with its resolution. M-PLANT-OBS and M-PLANT-SECTOR: each plant is
nonzero in the sector its gate reads (listed with each gate).

## Written with these numbers in view (counting zero)

HAND-6 (first-order mass `m = lambda G / 3`): light `0.034147230`, the electron `0.0213699295`, `d = +0.0127773`, bar
`2e-5`. LORENTZ2 (split single frame): the photino-selectron loop adds `0.0885434` to the electron's shift against the
gauge loop's `0.0775832`. Item 5: the selectrons' light constant `C_O^sel = +1/(40 pi^2)` (the word's `-1/(40 pi^2)`
turned); item 6: the Yukawa loop's Route R constant `-1/(24 pi^2)` at the readout (the gauge loop's turned).

## The carrier and the mass (B1)

HAND-8's carrier at `lambda = 1`: `W = E diag(U_beat, U_beat^dagger) E`, `E = mix(m/2)`, `m = K_b` (form F3, the
compounded leak at strength one, `SPEC_HAND8_MASS.md` section 3). HAND-5's and HAND-6's numbers are the first-order regime
and are not summed with the partner parts. The line's own prices on `K_b` are HAND-8's: `d_H8 = delta_gamma(1) -
delta_f(1)` on F3, read on its chain.

## The partners (B4, F1, F2, F3)

- **Two selectrons**, one per block (`partner_frame`: the carrier's spin trace is `2 cos omega cos K_b` times the
  identity on the mirror index), each a complex scalar with the leapfrog of LORENTZ2 T1'.
- **In light's loop:** spatial links through `K[A] = (1/2)(tr_spin W[A] + h.c.)` (HAND-5's gauged carrier, its mass
  vertices included); the scalar potential through LORENTZ2's time links with charge `c = 3` a beat (`pencil_zero`);
  the vacuum `(1/2)(theta_+ - theta_-)` over the Krein norms, normalised by `vacuum_cancels`.
- **In the electron's loop:** the Yukawa step in each frame of the beat with the selectron counted in frames
  (`PartnerYukawa.forced`), the block-diagonal vertex `sum_b phi_b* lambda^T eps psi_b` placed after the full `W(p)`, its
  contact `-(1/2) H_Y^2`, LORENTZ2's coupling `sqrt 2 e`; the photino the partner of Route R's photon W, the frame walker
  with phase `w_B/3` on the axis of `U_beat(l/2)`, weight `Z = cos(w_B/6)` (`photino_Z_unique`), on region F with the
  photon.

## The lines

- **Light's selectron line (L).** `S^sel_{j,a}(k) = -[I^sel_phi]_2(k; e_a)/6 - [I^sel_{A_a}]_2(k; e_j)/6`, HAND-6's form
  and coefficient of `q^2`, with `I^sel_phi` the time links' second-order energy (the pair form of item 4, two
  selectrons, `V = 3 phi`) and `I^sel_{A_a}` the links' (`f'(kappa) tr K2 + sum_g (1/2) f'[kappa, kappa_g] tr(K1 K1^dagger)`,
  `f = arccos(x/2)`). `D0^sel(j, a) = (2 pi)^-3 PV_O int S^sel + C_O^sel`, `C_O^sel = +1/(40 pi^2)`;
  `delta_gamma^phi = D0^sel / 2` averaged as HAND-6 (polarisations, then axes; HAND6_AMEND4).
- **The electron's photino-selectron line (E).** Route R on F with HAND-5's projector `Q` and readout
  `(kappa, xi, p) = (3, 1.8, 0.8) mu`: `delta_f^Y = -[(2 pi)^-3 PV int_F g^Y d^3 l + C_0^Y / (16 pi^2)]`,
  `C_0^Y = -2/3` at the readout (item 6), the axis mean (HAND5_AMEND3).
- **Line D.** `d_tot = d_H8 + delta_gamma^phi - delta_f^Y` against `b = 2e-5`: D-ONE (`abs(d_tot) <= b`), LIGHT-SLOWER
  (`d_tot > b`), LIGHT-FASTER (`d_tot < -b`); NOT READ while `d_H8` or line L is unread, or on a red gate. Exactly one
  fires. Line E is read on the processor as soon as its gates are green; lines L and D wait for the card.

Printed beside: each partner part alone and on its three axes; `d_H8`; the partner parts' sum.

## Gates (each with its plant, nonzero in the gate's observable)

Light (on the card; every gate and plant of items 4 and 5 is already run on its host and is re-run on the tier):

| gate | reads | plant |
|---|---|---|
| G-K0 | `K0 = kappa 1`, `kappa = 2 s cos K_b`, at 500 points to `1e-13` | P-K0: the Hermitian part dropped |
| G-CHARGE | a uniform scalar is `-i c` on the word's frame, `c = 3` to `1e-12` | P-CHARGE: the time link with `c = 1` (G-W9's charge then moves) |
| G-WARD | `K1(q=0) = -d_a kappa`, `K2(q=0) = d_a^2 kappa` to `1e-6` (a central difference's error) | P-WARD: HAND-5's P-W2, the mass undressed |
| G-W9 | the time links' pair form zero at `q = 0` pointwise; its zone mean falls as `q^2` | P-SEAGULL: the seagull term dropped |
| G-SYM | the per-mode and pair forms agree on a grid with whole-step shifts to `1e-9` relative (the pole pairs' rounding) | P-SYM: the factor `2` dropped |
| G-ORIGIN | the selectrons' `S^sel` against `Phi_E^sel`, `Phi_B^sel` at `r = 0.04, 0.02, 0.01, 0.005` (each halving falls by four, HAND-6 G-Z2's rule) and `C_O^sel` to `1e-9` | P-ORIGIN: `C_O^sel` with its sign turned |
| G-LONG | the longitudinal identity `(2 pi)^-3 PV_O int S^sel_long + C_long^sel = 0` within `b/10`, `C_long^sel = 8.481957e-4` | P-LONG: `C_long^sel = 0` |
| G-MASSLESS | `(2 pi)^-3 int I^sel_A(k; 0) / 6` within `b/10` on the read's layout | P-MASSLESS: the seagull `K2` halved |
| G-Z3 | resolution as HAND-6: `N^sel = 3 max` over the layouts and the ball | P-Z3: the coarse layout `N' = 32` |
| G-BIT | tier and referee bit-equal on raw f64 dumps | P-BIT: one ulp in the referee's `K_b` |

The electron (on the processor):

| gate | reads | plant |
|---|---|---|
| G-T2 | at `(z, p) = (1, 0)` the Yukawa loop and contact cancel pointwise on the beat (`partner_loop_zero`) within `1e-13 max(1, 1/sin Om)` at 1,000 points | P-CONTACT: the contact dropped |
| G-LOCAL | the integrand at the origin against the local form of item 6 (ratio within `1 +- 3e-4` at `r/mu = 0.05` to `50`, RESIDUE2 1a's check) | P-LOCAL: the selectron counted in beats (factor 9 of 27) |
| G-IR | the integrand's `A` part falls as `-1/(4 r^3)` at the origin (coefficient `1/(8 pi^2)` integrated) and `A - B_j` has no `1/r^3` mean (angular average below `1e-6` of `A`'s) | P-IR: the photino's `Z` set to `1` (LORENTZ2's P7, the doubler channel) |
| G-SPLIT | the instrument on the split single frame reproduces LORENTZ2's K2, `0.0885434`, within `1e-3` relative (LORENTZ2's fit precision) | P-SPLIT: the coupling without its `sqrt 2` |
| G-AXES | the three axes agree within `b/10` (Route R's RG3; identity D is a statement on the block structure the Yukawa loop shares) | P-AXES: one frame's vertex weight `1.01` |
| G-RES | `e_R = |delta_f^Y(level 4) - delta_f^Y(level 3)| <= b/3` | P-RES: level 2 against level 3 |
| G-BIT | kernel and referee bit-equal on raw dumps | P-BIT: one ulp in the referee's `K_b` |

Error budget for line D: `N^sel + e_R + N_H8 + e_H8 <= b`.

## Kernel tiers and counts (F7)

Contract `engine/kernel/SPEC_PARTNER_SPEED.md`, committed alone after the freeze. Line E: a fork of HAND-8's electron
tier (`kernel_h5e.wasm` with F3) with a new fragment for the photino-selectron integrand, its referee extending
`holon_kernel_ref::h5e`; Route R's levels 3 and 4 are `6.0e7` and about `4.8e8` rule points; processor only, two
threads, through the scheduler. Line L: a fork of HAND-8's light tier (`kernel_h5.wasm` with F3) with the selectrons'
pieces, on HAND-6's layout, about `3.6e9` point calls; on the card when the lead gives it.

## Forecast (counts zero)

`delta_f^Y` near `+0.023` (LORENTZ2's `1.14` ratio to the gauge loop carried to the beat's `0.0205`); `delta_gamma^phi`
near `+0.017` (half the word's, the scalar's share of the electric logarithm). Line D's branch waits on `d_H8`.

## What the first review changed

B1: the mass is F3 throughout; HAND-5/6's numbers are stated as the other regime. B2: G-SPLIT reproduces K2 on its own
arm; the beat line's gates are its own (G-T2, G-LOCAL, G-IR). B3: the pi-shift gate is gone; light's selectron part is
gated by Ward, charge, massless, the origin's forms and the longitudinal identity. B4: the photino is photon W's partner
with `Z = cos(w_B/6)` on F. B5: each partner part is read in HAND-6's or Route R's own form, with its derived origin
constant (items 5 and 6). F1: two selectrons, a block-diagonal vertex, the factor `2` in light's loop. F2: the vertex
after the full `W(p)`; T2 restated on the beat (G-T2). F3: the gauging written out (item 4: `K[A]` for links, time links
for the scalar potential, the seagull, Ward, charge, massless). F4: G-IR on the beat. F5: P-SEAGULL is nonzero (the time
links' seagull term); P-Z3 a grid plant; P-BIT on F3's `K_b`. F6: bars from the record's own rules and the budget
`<= b`. F7: the counts and the tiers named. Notes: `slope_positive` is cited for the `z`-slope only; NOT READ added; the
axis means as HAND6_AMEND4 and HAND5_AMEND3.
