# PARTNER-READ-1 results: the read gives the walk's partner no mass at one loop. `delta(1) = 0` exactly; D-ZERO, against the forecast D-UP

Stake `PARTNER_READ1_STAKE.md` (frozen `c1b25b6a`), amendments 1 (`24e3552b`), 2 (`6211f38e`), 3 (`46a02962`). Tier PL
(`engine/kernel/SPEC_PARTNER_LOOP.md`, `b145bed8`): the fork of LANDSCAPE, its fragments 00 to 30 byte-equal
(`pins_partner_loop_carried.sha256`), `40_partner_loop.wat` new, `kernel_partner_loop.wasm` sha256 `ce46e66a...`
(`d610ef81`); referee `holon-kernel-ref/src/partner_loop.rs`; host `engine/kernel/partner_loop.mjs`. Processor only.
The read made twice in order, bytes equal (sha256 `d58ef168...6a1c4943` both). Records `partner_read1_runs/`.
Regime: the scalar partner's self-energy at `(z, p) = (1, 0)`, per `e^2`, the word's line on the four-band carrier
(`K_b` compounded over the beat's fifteen hops), LORENTZ2's photino, after-frame vertices and contact, LORENTZ2's
frame-frequency rule; adaptive Gauss-Legendre over the zone at `1e-4, 2e-5, 5e-6, 1e-6`.

## The finding

| line | read | branch |
|---|---|---|
| D | `delta(1) = 0` (hex `0000000000000000`) at all four tolerances; imaginary part `0`; bar `b = 1e-6` | **D-ZERO** (forecast D-UP) |

**Stated plainly:** at full strength the read gives the partner a one-loop pole shift of exactly zero. The loop part is
`+0.05693574` per `e^2` and the contact `-0.05693574`, equal to the last bit at every quadrature node; the imaginary
part is zero at every node. The same at `lambda = 0.9457`, `0.6` and `0` (loop parts `0.05677`, `0.05529`, `0.04985`,
each cancelled by its contact). With `PartnerTrace.partner_degenerate` (tree level) the walk's read splits a partner
from its word neither at tree level nor at one loop. This is `PartnerLoop.partner_loop_zero` (stated before any code in
the tier's contract) read on the kernel.

**Under the ruling not given** (partner mass `sqrt(delta e^2) E_cell`): `0` GeV.

## Gates and plants (after amendment 3; every gate green, every plant convicts)

| gate | read | plant |
|---|---|---|
| G-BIT | `10,688` of `10,688` raw f64 equal (integrand parts at 1,064 points at `lambda = 0, 1`; quadrature totals and box counts at the four tolerances) | P-BIT (referee `K_b` one ulp): `153` differ |
| G-NODE | `1,064` points at `lambda = 0`, none over the bar (worst `2.8e-4` of it); integrated `0` | P-CONTACT: all `1,064` over; integrated `0.0499` |
| G-CARRIER | `K_b((pi/3) e_0) = 0.758873` at `1` (record `0.7589`), `0.734556` at `0.9457` (record `0.7346`) | P-READ: `1.166667`, `1.103317` |
| G-CONV | boxes `8, 120, 120, 288`, none at the cap, last step of `Re` loop `1.05e-9` | P-CONV (cap 4): `8` boxes at the cap |

The first gate run (`first_gate_run/`) had G-CONV red on "boxes increase strictly" (`120, 120`); amendment 3 restated
that clause before the rerun. No line had been read.

## What this states

- The read does not split the walk's partner from its word at tree level or at one loop. The partner scale is not set
  by the read on the record's carrier at either order.
- The concern stated in the contract before the build stands as read: the integrand is zero by algebra, so the tier
  measured an identity (its floor here is exact zero, the two parts equal to the bit).
- Owed (campaigns 88, 136): what in the walk breaks the partner's degeneracy with its word, outside the read's action
  on the word's line.

## Prior art and convergent findings

`PRIOR_ART.md` read: the LORENTZ2 row (the partners on the walk; Jain and Ralston; Groot Nibbelink and Pospelov) is the
nearest. The result here is the standard one that an unbroken supersymmetric multiplet stays degenerate under its own
radiative corrections (non-renormalisation; the boson and fermion loops cancel), reached on the walk with the read's
mass inside the loop: a **convergent finding** with the supersymmetric non-renormalisation theorem (Grisaru, Rocek and
Siegel, Nucl. Phys. B 159, 429 (1979); recalled, not opened before this note; open before a page cites it). Proposed
`PRIOR_ART.md` row (not entered): next free: the partner's one-loop pole shift on the four-band carrier is zero
(`PartnerLoop.lean`, `PARTNER_READ1_RESULTS.md`) | Grisaru, Rocek and Siegel (1979) | CONVERGENT FINDING (to be opened).
