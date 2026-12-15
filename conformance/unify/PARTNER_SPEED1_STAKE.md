# PARTNER-SPEED-1 stake: light's price against the electron's with the partners in the loops

**FROZEN 2026-12-15, committed alone.** Two reviews by fresh agents (model opus): the first draft `f3d83fe2`, REDRAFT
(`partner_speed1_prefreeze/REVIEW.md`); the redraft `64311f24`, FIX-THEN-FREEZE (`REVIEW2.md`, copy
`STAKE_REDRAFT_as_reviewed.md`). Every item of both is answered ("What the reviews changed", at the end).

witness: `CIRISHolon.PartnerSpeed.slope_positive` (`lean/CIRISHolon/PartnerSpeed.lean`): the partner pair's cancellation
with its contact holds at the pole and not in the residue, so the speed difference with the partners is read here.
Spine: `StraightLine.step2` (three frames one beat), `PartnerTrace.partner_frame`, `PartnerGauge.vacuum_cancels`,
`spinTrace_phase`, `PartnerTime.pencil_zero`, `vacuum_uniform`, `PartnerBeat.photino_Z_unique`, `PartnerYukawa.forced`,
`PartnerLoop.partner_loop_zero`, `ConeCount.origin_cancels`. Campaigns 44 ("the partners' loop on the beat") and 87.
Derivations: `PARTNER_SPEED1_DERIVATIONS.md` items 1 to 6 and `PARTNER_YUKAWA_FORMS.md`, each with its host and gates.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-HOMOG, M-DEVICE-CLASS. M-DEVICE-CLASS: "gpu" names HAND-5's device driver file only; line E is read on the processor, and a device read would be bit-equal to the referee (G-BIT). M-HOMOG: "local" names the integrand's form at the origin (RESIDUE2 1a), not a homogeneity claim; the carrier is read over the whole zone and region F. M-BARE-CHARGE: the selectrons carry the word's charge,
`c = 3` a beat (G-CHARGE); no charge is read. M-LOOP-BLIND: "loop" is a one-loop self-energy or static response, a sum
over the zone; the values are the observables, each with its resolution. M-PLANT-OBS and M-PLANT-SECTOR: each plant is
nonzero in the sector its gate reads (listed with each gate).

## Written with these numbers in view (counting zero)

HAND-6 (first-order mass): light `0.034147230`, the electron `0.0213699295`, `d = +0.0127773`, bar `2e-5`. LORENTZ2
(split single frame): the photino-selectron loop `0.0885434` against the gauge loop's `0.0775832`. Item 5:
`C_O^sel = +1/(40 pi^2)` (the second review: `Phi_E^sel - Phi_B^sel = -(Phi_E - Phi_B)^word` at every `u`); item 6:
`C_0^Y = -2/3` at the readout.

## The carrier (B1)

HAND-8's carrier at `lambda = 1`: `W = E diag(U_beat, U_beat^dagger) E`, `E = mix(m/2)`, `m = K_b` (F3,
`SPEC_HAND8_MASS.md` section 3). HAND-5/6's numbers are the first-order regime, stated beside. The line's own prices are
HAND-8's on F3: `d_H8 = delta_gamma(1) - delta_f(1)`, "read" when HAND-8's F3 outcome lands in one of its three bands.

## The partners

- **Two selectrons**, one per block (`partner_frame`), each a complex scalar with LORENTZ2 T1''s leapfrog.
- **Light's loop:** spatial links through `K[A] = (1/2)(tr_spin W[A] + h.c.)` (HAND-5's gauged carrier with F3's mass
  vertices); the scalar potential through the time links, `V = 3 phi` a beat; the vacuum `(1/2)(theta_+ - theta_-)`,
  normalised by `vacuum_cancels`. Per unit of the word's `phi`: `I^sel_phi = 18 E2sym / V0^2` (two selectrons, `V = 3 phi`),
  `E2sym` item 4's pair form; `I^sel_{A_a} = sum_selectrons [f'(kappa) tr K2 + sum_g (1/2) f'[kappa, kappa_g] tr(K1_g K1_g^dagger)]`,
  `f = arccos(x/2)`, `K1_g = (1/2)(tr_spin OUT_g + (tr_spin BACK_g)^dagger)`, `K2 = (1/2)(tr_spin V2 + h.c.)` (the host's
  form, `partner_link.rs`).
- **The electron's loop (B-i):** the Yukawa step acts after each frame's step inside each block: in the thing's block after
  frame `b` of `U_beat = B0 B1 B2` (list order), in the mirror's block after frame `b` of `U_beat^dagger = B2^dagger
  B1^dagger B0^dagger` (reverse order); `E` stays outside both blocks (before the first frame and after the last). The
  vertex at frame `b` has the block's earlier frames as its prefix and its later frames as its suffix, each at its line's
  momentum, as Route R's gauge vertices; the out-vertex carries the photino's frame step; three contacts a beat
  (`-(1/2) H_Y^2` at each frame). The selectron is counted in frames, `1/(2 sin(Om/3))` with `Om` its beat phase
  (`PartnerYukawa.forced`); the coupling `sqrt 2 e`; the vertex block-diagonal over the two selectrons. **Routing (F2):** the
  photino at `l` in F, the selectron at `p - l`, the readout's `p`-difference on the selectron's line. The photino: the
  frame walker with phase `w_B/3` on the axis of `U_beat(l/2)`, `Z = cos(w_B/6)` (`photino_Z_unique`), on F.

## The lines

- **Line L, light's selectron part.** `S^sel_{j,a} = -[I^sel_phi]_2(k; e_a)/6 - [I^sel_{A_a}]_2(k; e_j)/6`;
  `D0^sel = (2 pi)^-3 PV_O int S^sel + C_O^sel`, `C_O^sel = +1/(40 pi^2)`; `delta^sel = D0^sel/2`; `delta_plus^sel`,
  `delta_minus^sel` and their mean `delta_gamma^phi`, the axis means as HAND6_AMEND4.
- **Line E, the electron's photino-selectron part.** Route R on F with HAND-5's `Q` and readout `(3, 1.8, 0.8) mu`:
  `delta_f^Y = -[(2 pi)^-3 PV int_F g^Y + C_0^Y / (16 pi^2)]`, `C_0^Y = -2/3`; the axis mean (HAND5_AMEND3), the three
  axes printed. Branches: E-READ (gates green, `e_R <= b/6`); E-NOT-READ otherwise.
- **Line D.** `d_tot = d_H8 + delta_gamma^phi - delta_f^Y`, in order: NOT READ (a gate red, a plant not caught, `d_H8` or
  line L unread, or the budget over `2b/3`); TWO (`|delta_plus^tot - delta_minus^tot| > b`, the polarisations including
  the selectrons' parts); ONE-SPEED (`|d_tot| <= b`); LIGHT-SLOWER (`d_tot > b`); LIGHT-FASTER (`d_tot < -b`). Exactly one
  fires. Line E is read on the processor; lines L and D wait for the card and the lead's word.

Error budget: `N^sel <= b/6`, `e_R <= b/6`, with HAND-8's own errors, the sum at most `2b/3` (F8).

## Gates (a red gate means no staked read; each plant nonzero in its gate's observable)

Light (line L, on the card; G-K0 and G-W9 (i) are instrument checks of proved identities):

| gate | reads | plant |
|---|---|---|
| G-K0 | `K0 = kappa 1`, `kappa = 2 s cos K_b`, at 500 points, residual `<= 1e-13` | P-K0: the Hermitian part dropped |
| G-CHARGE (B-iv) | the instrument's pencil in a uniform `phi`: zeros at `omega +- 3 phi` to `1e-12` at 500 points | P-CHARGE: the time link with `c = 1` (zeros at `omega +- phi`) |
| G-WARD | `K1(q=0) = -d_a kappa`, `K2(q=0) = d_a^2 kappa` within `1e-6` (a central difference at `1e-4`) | P-WARD: HAND-5's P-W2, the mass undressed |
| G-W9 | the pair form zero at `q = 0` pointwise; the zone mean's ratio per halving of `q` in `[3, 4.5]` at `q = 0.2` to `0.025` (`q^2` with the origin cone's `ln q`: `4 (1 - ln 2 / ln(1/q))` lies in `(3, 4)` there, the grid adds `0.5`) | P-SEAGULL: the seagull term dropped |
| G-SYM | the per-mode and pair forms agree on a whole-step grid within `1e-6` relative (the host read `1.4e-7`) | P-SYM: the factor `2` dropped |
| G-Z0 | HAND8_AMEND2's layout on F3, `N = 128`, `delta = 0.26806`, its gap and strips | P-Z0: the layout's `N` halved |
| G-Z1 | the selectrons' point against the referee's jet within HAND-6's G-Z1 bar | P-Z1: the jet's second order dropped |
| G-Z8 | the divided differences' denominators bounded below on the read's points by the gap (`kappa_k - kappa_{k+q}` enters only as `f'[.,.]`, bounded where `omega + omega' >= g`) | P-Z8: `f'` in place of the divided difference |
| G-ORIGIN | `S^sel` against `Phi_E^sel - Phi_B^sel` at `r = 0.04, 0.02, 0.01, 0.005`, each halving falling by at least `3`; `C_O^sel` to `1e-9` | P-ORIGIN: `C_O^sel` with its sign turned |
| G-LONG | `(2 pi)^-3 PV_O int S^sel_long + C_long^sel = 0` within `b/10`, `C_long^sel = 8.481957e-4` | P-LONG: `C_long^sel = 0` |
| G-MASSLESS | `(2 pi)^-3 int I^sel_A(k; 0) / 6` within `b/30` (HAND-6 G-Z5) | P-MASSLESS: `K2` halved |
| G-Z3 | `N^sel = 3 max` over the layouts and the ball, `<= b/6` | P-Z3: the coarse layout `N' = 32` |
| G-BIT | tier and referee bit-equal on raw f64 dumps | P-BIT: one ulp in the referee's `K_b` |

The electron (line E, on the processor; G-T2 is an instrument check):

| gate | reads | plant |
|---|---|---|
| G-T2 | at `(z, p) = (1, 0)` the nine frame pairs and three contacts cancel pointwise (`partner_loop_zero` per pair; at `p = 0` every prefix is the identity) within `1e-13 max(1, 1/sin(Om/3))` at 1,000 points | P-CONTACT: the contacts dropped |
| G-S2 | the beat photino against photon W: `Z (zeta - W_f)^{-1} = (1 - W_f^{-1}/zeta) Z / (zeta + 1/zeta - 2 cos(w_B/3))` and `Z / (2 sin(w_B/3)) = 1/(4 sin(w_B/6))` at 1,000 points to `1e-13` | P-S2: `Z = 1` |
| G-LOCAL | the integrand at the origin against item 6's local form, ratio `1 +- 3e-4` at `r/mu = 0.05` to `50` | P-LOCAL: the gauge routing (the `p`-difference on the photino's line); P-LOCAL9: the selectron counted in beats |
| G-IR | (i) the `A` part's `1/r^3` coefficient at the origin `-1/4` within `1e-3` relative (G-LOCAL's `3e-4` times three); (ii) the `1/r^3` mean of `A - B_j` below `1e-3` of `A`'s | P-IR(i): the selectron's sign flipped (LORENTZ2 P3); P-IR(ii): the `eps` dropped (LORENTZ2 P5) |
| G-SPLIT | the instrument's split-walk arm (the whole zone, the photino `U_split(l/2)^2` with `Z = cos(omega_g/2)`, LORENTZ2's `mu`-ladder `0.025` to `0.2` and its four-term fit) reproduces LORENTZ2's K2, `0.0885434`, within `2.5e-5` (three times the fit's four-term against three-term difference, `8.3e-6`, `lorentz2_runs/SUMMARY.txt`) | P-SPLIT: the coupling without its `sqrt 2` |
| G-RES | `e_R = |delta_f^Y(level 4) - delta_f^Y(level 3)| <= b/6` | P-RES: level 2 against level 3 |
| G-BIT | kernel and referee bit-equal on raw dumps | P-BIT: one ulp in the referee's `K_b` |

## Kernel tiers and counts (F7)

Contract `engine/kernel/SPEC_PARTNER_SPEED.md`, committed alone after this freeze. Line E: a fork of the F3 electron tier
`kernel_h8e2.wasm` (`2e0149ed`, `build_h5e.sh` at `1b2a7f68`, branch `unify/lambda-star`), or of `kernel_pread`
(SPEC_PARTNER_READ1, `e90399c0`) which already carries `W`, the spin trace and the partner eigenvalues, with a fragment for
the photino-selectron integrand; the referee `holon_kernel_ref::h5e` with `set_form` (`dc1599fc`) extended. Route R's
level 3 is `60,450,624` points and level 4 `95,551,488` (LORENTZ3C_ROUTE_R and HAND-5's record). The processor rate of
the fork's integrand is measured before the read and its wall time stated; if two threads cannot carry level 4, the
read is on the device tier HAND-5's electron used (`h5egpu_run.mjs`), with the lead's word. Line L: a fork of HAND-8's F3
light tier on HAND8_AMEND2's layout, its count recomputed there (HAND-6's `3.6e9` was `N = 288`).

## Forecast (counts zero)

`delta_f^Y` near `+0.023`; `delta_gamma^phi` near `+0.017`. Line D waits on `d_H8`.

## What the reviews changed

First review: B1 the F3 carrier; B2 G-SPLIT on its own arm, the beat gates its own; B3 the pi-shift gate replaced (Ward,
charge, massless, the origin, the longitudinal identity); B4 the photino photon W's partner (G-S2); B5 each part in its
own form with its derived constant; F1 two selectrons; F2 the vertex placement and routing; F3 the gauging (item 4); F4
G-IR on the beat; F5 plants nonzero; F6 bars from the record; F7 counts and tiers. Second review: B-i the per-frame
vertex with its prefix, suffix and contacts, G-T2's target; B-ii G-AXES dropped, the axis mean; B-iii P-IR(i) and (ii)
from LORENTZ2's P3 and P5; B-iv G-CHARGE on the pencil; F1 `18 E2sym/V0^2`; F2 the routing and P-LOCAL; F3 TWO,
ONE-SPEED, NOT READ; F4 the bars (G-SYM `1e-6`, G-W9's window, G-IR from G-LOCAL, G-SPLIT from the fit, G-Z3 `b/6`,
G-MASSLESS `b/30`, G-ORIGIN at least `3`); F5 the split arm named; F6 G-Z0, G-Z1, G-Z8, G-S2; F7 the counts and tiers; F8
the budget `2b/3`. Notes taken: the instrument checks named; G-T2's bar on `sin(Om/3)`.
