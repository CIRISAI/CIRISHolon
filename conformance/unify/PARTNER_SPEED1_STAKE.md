# PARTNER-SPEED-1 stake (draft for review): light's price against the electron's with the partners in the loops

witness: `CIRISHolon.PartnerSpeed.slope_positive` (`lean/CIRISHolon/PartnerSpeed.lean`): the partner pair's cancellation
with its contact holds at the pole (`PartnerLoop.partner_loop_zero`) and not in the residue, where each pair adds the
one-signed `w / (1 - cos theta)`; so the speed difference with the partners is not fixed by an identity of the
integrands, and this stake reads it. Spine also `PartnerTrace.partner_degenerate` (the partner's beat is its word's on
the four-band carrier, so the selectron's line on the carrier is the scalar with frame `2 cos Phi`). Campaigns 44
("the partners' loop on the beat", owed) and 87. Draft 2026-12-14; one adversarial review before freeze; no code before
freeze.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE. M-BARE-CHARGE: the selectron carries the electron's charge `e`, the same coupling as the photon's loop on the word; no charge is read. M-LOOP-BLIND: "loop" is a one-loop self-energy or response, a sum
over the zone; the values are the observables, each with its resolution. M-PLANT-OBS and M-PLANT-SECTOR: each plant is
nonzero in the sector its gate reads (listed with each gate).

## Written with these numbers in view (counting zero)

HAND-6 (`HAND6_RESULTS.md`): at `lambda = 1` on the four-band carrier, light's one-loop deficit `delta_gamma(1) =
0.034147230` (the word's loop in light's static response), the electron's `delta_f(1) = 0.0213699295` (HAND-5, the
photon's loop on the word), `d = +0.0127773`, bar `b = 2e-5`. LORENTZ2 (`LORENTZ2_RESULTS.md`), free split walk: the
photino-selectron loop adds `0.0885434` to the electron's shift (K2, after the frame), the selectron leaves the photon's
speed alone (by LORENTZ1's shift symmetry); `kappa` from `-3.063` to `-6.5584`.

## What is in each price on the record, and what the partners add

| side | on the record | the partner lines this stake adds |
|---|---|---|
| light, `delta_gamma` | the word's loop in light's static response, the coefficient of `q^2` (HAND-6, section 2) | the selectron's loop in light's static response: the charged scalar of frame `2 cos Phi` with LORENTZ1's scalar-potential vertex and its seagull |
| the electron, `delta_f` | the photon's loop on the word (HAND-5's readout) | LORENTZ2's photino-selectron loop and its contact, the vertex after the frame, the photino `U(l/2)^2` with `Z = cos(w/2)`, the selectron of frame `2 cos Phi` |

## Lines

- `delta_gamma^phi(1)`: the selectron's loop in light's static response at `lambda = 1`, HAND-6's readout (the
  coefficient of `q^2`, the origin's sphere in its own ball, the axis mean).
- `delta_f^Y(1)`: the photino-selectron loop's shift of the electron at `lambda = 1`, LORENTZ2's readout (`A_Y - B_Y`,
  the axis mean), with the selectron's frame `2 cos Phi`.
- **Line D:** `d_tot = (delta_gamma(1) + delta_gamma^phi(1)) - (delta_f(1) + delta_f^Y(1))` against `b = 2e-5`:
  D-ONE (`abs(d_tot) <= b`), LIGHT-SLOWER (`d_tot > b`), LIGHT-FASTER (`d_tot < -b`). Exactly one fires.

Printed beside: the two partner parts alone, their three axes, and the same at `lambda = 0`.

## Instrument

Tier PL extended (a new fragment on its pages, the certified fragments byte-equal): the selectron and photino lines with
their momentum dependence, LORENTZ2's integrand for `Sigma_Y(z, p)` with the selectron on the carrier, the static
response's scalar-loop integrand; the referee extends `holon-kernel-ref/src/partner_loop.rs` bit for bit; the
quadratures as HAND-6's and LORENTZ2's rules. Processor only.

## Gates (each with its plant)

| gate | reads | plant |
|---|---|---|
| G-L2 | at `lambda = 0` the electron's partner part reproduces LORENTZ2's K2, `0.0885434`, within `1e-5` | P-SEL: the selectron's sign flipped |
| G-SHIFT | at `lambda = 0` the selectron's loop leaves light's static response unchanged (LORENTZ2's exact statement) within `1e-8` | P-SEAGULL: the seagull dropped |
| G-NODE | the partner loop and its contact cancel at `(z, p) = (1, 0)` pointwise (`partner_loop_zero`, LORENTZ2's T2) | P-CONTACT: the contact dropped |
| G-BIT | kernel and referee bit-equal on raw f64 dumps | P-BIT: one ulp in the referee's `K_b` |
| G-CONV | each partner part's last resolution step under `b / 10` | P-CONV: the depth cap halved |

## Forecast (arithmetic, counts zero)

LIGHT-FASTER: by `slope_positive` the electron's partner part is one-signed, and on the free walk it is `0.0885`, seven
times HAND-6's `d`; the selectron does not move light at `lambda = 0`.

## Prior art and convergent findings (abstracts opened; `conformance/sources/SOURCES2.md` holds Groot Nibbelink and Pospelov as read)

| result here | match | relation |
|---|---|---|
| the partner's pole stays at its word's at tree level and one loop (`PartnerTrace`, `PartnerLoop`, PARTNER-READ-1) | Groot Nibbelink and Pospelov, "Lorentz Violation in Supersymmetric Field Theories", hep-ph/0404271, PRL 94, 081601 (2005): with exact supersymmetry the lowest Lorentz-violating operator has dimension five, stable under radiative corrections | **Convergent finding** on the protection at the pole: credited |
| the protection does not reach the residue on the walk (`PartnerSpeed.slope_positive`); LORENTZ2's partners add to the slowing | Bolokhov, Groot Nibbelink and Pospelov, hep-ph/0505029, PRD 72, 015013 (2005): dimension-five operators mix into dimension three through the soft masses | **Close relative**: protection broken by the soft scale there, by the walk's own breaking here |
| one limiting speed for a supersymmetric theory | Redigolo, arXiv:1106.2035, PRD 85, 085009 (2012): the Lorentz-violating constant in the algebra does not renormalize | **Close relative**: one constant for the whole multiplet structure; the walk keeps the free multiplets only |
| the fine-tuning the partners were to remove | Jain and Ralston, hep-ph/0502106, PLB 621, 213 (2005); Collins, Perez, Sudarsky, Urrutia and Vucetich, gr-qc/0403053, PRL 93, 191301 (2004) | credited (already on `PRIOR_ART.md`'s LORENTZ2 row) |
