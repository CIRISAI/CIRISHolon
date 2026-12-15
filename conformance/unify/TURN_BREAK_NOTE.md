# The walk's own breakings of the copies' turn: none rides the beat bit, so the mixing stays the identity; the one-direction turn's mirror gives the second light scale

Campaigns 131 and 135. 2026-12-15. A derivation, landed as `lean/CIRISHolon/TurnBreak.lean` and this page, with the
arithmetic `light_families/lf_turnone.mjs` (`lf_turnone.txt`); branch `unify/turn-break` from `origin/main` at
`d230efc8`. It reads `MixingAxis.lean` (branch `unify/mixing-axis`, `8a57a8fb`) and `LightFamilies.lean`.

## The finding

- **The mixing.** None of the walk's own breakings of the copies' turn rides the beat bit. The beat bit names the beat a
  word is read in, and at a steady schedule the read of beat `k + 15 b` is the read of beat `k` (`beat_bit_is_a_beat`),
  so every breaking, being a property of the walk, the read's place or the turn, is one and the same for the up and the
  down word. They take one form and `V = 1`: angles `0`, `0`, `0`, phase `0`, against `0.22501`, `0.04183`, `0.003732`
  and `J = 3.12e-5`.
- **The second light scale.** One breaking gives it: a turn on one direction, on the mirror modes. There the beat's phase
  is even in that direction (`even_no_first_order`), so the copies' phases move at second order only, as the quadratic
  ladder `beta (J^2 - 6 J)` (`quadratic_ladder_ties`), which ties the mirror pairs. The two odd combinations take nothing
  through the heavy copy (`LightFamilies.tie_share_zero`), and the three even levels come at fourth order in the turn in
  the fixed ratios **`0.064813 : 0.52621 : 1`**, summing to `329/9 beta^2 / Gamma_h` (`quadratic_ladder_var`).

## The pieces, smallest first

1. **What the beat bit is.** A word is three corner bits and a beat bit; the second weak bit is the beat read against
   the corners' parity (`Forced.lean`; SIXTEEN-FORCED-1). "Three say which of the beat's steps come before its read, two
   say which beat" (step 6): the up and the down word of one colour see the same steps of the beat before their read,
   one in this beat and one in the next (FRAME-SIXTEEN-1, S1). On a beat-periodic walk with a steady read the two see
   the same fifteen steps and the same read (`beat_bit_is_a_beat`; `EndToEnd.steady_words_one_read`).
2. **A whole frame does not break the copies' turn.** Moving one copy turns a sub-step of size `s` by `pi J s / 3`: a
   sign `(-1)^J` at size 3, nothing at size 6. Each frame gives every axis size 6 (`frame_axis_six`), so the frame
   carries the sign `1` on every axis (`frame_commutes`). The frame's `a b c b a` roles break the sameness of the three
   axes, not the copies' move.
3. **A read inside a frame splits the three copies into six.** After the frame's first sub-step the copies carry
   `(-1)^J` (`first_step_odd`): the six copies' parity, the mirror's (`MirrorFamilies.lean`).
4. **A turn on one direction breaks the copies' turn,** and on the mirror modes at second order only
   (`even_no_first_order`): `theta_J = beta (J^2 - 6 J)`, `beta = (2 pi^2 / 9) eps^2 d^2 theta / d k_0^2`. Run on the
   walk's own beat at `eps = 10^-3`: the phases' fit `alpha J + beta J^2` gives `alpha / beta = -5.99991` to `-5.99997`
   on the boxes of 15, 21, 27, residual `3.7e-5` to `5.9e-5` of the spread.
5. **The levels.** The ladder takes the values `0, -5 beta, -8 beta, -9 beta` with weights `1, 2, 2, 1` (out of 6). The
   ties leave two odd levels at nothing through the heavy copy; the three even levels are, in units of
   `beta^2 / Gamma_h`, `1.48915`, `12.0903`, `22.9761`. Read on the walk at `eps = 10^-3`, strength `1/2`: lowest over
   highest `0.06484`, `0.06486`, `0.06483`, middle over highest `0.52638`, `0.52644`, `0.52630` on 15, 21, 27.
6. **The odd pair** is reached directly by the read, first order in the read and second in the turn, the second at 4
   times the first (`MirrorSpin.second_is_four_times_first`; MIRROR-1).
7. **The other breakings** (the read's place in the cell, the order of the frames against the mirror order, the hand's
   spread across the three axes, `0.0209930` to `0.0217049`) are properties of the read's place, of the walk or of the
   turn, shared by both words (piece 1). The spread moves the light levels at first order by `|D(1)| <= 1.28e-4`
   (TURN-SPREAD-1).

## The statement that would make the mixing otherwise

The up and the down word differ by which beat they are read in, so a mixing needs a read that differs from one beat to
the next by a part that does not commute with the copies' turn. The record's change of the read over a beat is a
number times the read (`1 / n* = 3.08e-5` at tan beta `51.9`, TABLE_ROWS2; `LightFamilies.level_read_change`), which
moves levels and not vectors; the change of its axis goes between class vectors (`MixingAxis.common_mass_states`). One
sentence for the research lead: **the read changes from one beat to the next by a part that breaks the copies' turn**;
its size sets `V_us`.

## The forecast for TURN-ONE-2 (the ratios at the hand's size, read by content)

On the mirror modes, T-ONE: the two odd levels (pair 1 odd, pair 2 odd) in the ratio `4`; the three even levels (pair 1
even, pair 2 even, middle) in the ratios `0.0648 : 0.526 : 1` at small turn. At the hand's `X_0 = 0.0214`, strength
`1/2`, the closed form gives `0.072 : 0.564`, `0.097 : 0.694`, `0.080 : 0.601` on 27, 21, 15, where the highest even
level is `0.25` to `0.51` of the heavy rate (the closed form needs it well under one). At the standing read
(`t = 3.8986e-3`) the closed form is out of its regime at the hand's size (the levels exceed the heavy rate).

Printed beside, deciding nothing: the measured ratios of a first family to a second, `u/c = 1.979e-3`, `d/s = 5.000e-2`,
`e/mu = 4.745e-3`; which levels are the families is the research lead's ruling.

## Prior art and convergent findings

`PRIOR_ART.md` read for the democratic matrix and its breaking (C28b). Searches, generic terms: "circulant quark mass
matrices Z3 cyclic symmetry diagonalized by same unitary matrix CKM identity no mixing"; "Gatto Sartori Tonin relation
Cabibbo angle square root of down strange mass ratio derivation"; "fermion mass hierarchy from symmetry forbidding
first-order term light generation masses arise at higher order in small breaking parameter discrete flavor symmetry".

| result | source | relation |
|---|---|---|
| the mixing is the identity while both words' reads commute with the copies' cyclic turn | Low and Volkas, Phys. Rev. D 68, 033007 (2003), hep-ph/0305243, Sec. II.3 (HTML read); Adler, hep-ph/9711393 (abstract and HTML read) | **convergent finding**, credited (as in `MIXING_AXIS_NOTE.md`) |
| the Cabibbo angle from the light mass ratio, `tan^2 theta_C ~ m_d / m_s` | Saldaña-Salazar, "The flavor-blind principle: A symmetrical approach to the Gatto-Sartori-Tonin relation", Phys. Rev. D 93, 013002 (2016), arXiv:1509.08877 (abstract and HTML read): "The pioneering work of Gatto, Sartori, and Tonin showed a relation satisfying, with good accuracy," Eq. (1) | **close relative**: a mixing set by the light ratio; here the mixing is the identity, so no such relation is read |
| light levels at a higher order in a small breaking because a symmetry forbids the first | Froggatt and Nielsen's power counting, and U(2) flavour models (hep-ph/9610449), found by search, not opened | **close relative by search, not credited until opened** |
| the quadratic ladder's pure numbers `0.064813 : 0.52621 : 1` | none | **no match found** on the searches above |

**Proposed `PRIOR_ART.md` row (next free number):** `| C(next free) | A turn on one direction on the mirror modes moves
the copies' phases at second order as beta (J^2 - 6J), ties the mirror pairs, and gives three even light levels at
fourth order in the ratios 0.064813 : 0.52621 : 1 (lean/CIRISHolon/TurnBreak.lean; conformance/unify/TURN_BREAK_NOTE.md)
| Froggatt and Nielsen; U(2) flavour models (hep-ph/9610449), by search | **No match found** for the numbers; the
mechanism, a symmetry that removes the first order, is the close relative's. | not opened |`

## Proposed cell text

"Other fermion masses, quark mixing, Higgs" — **partly**: the light levels in closed form (`LightFamilies.lean`), the
second light scale from the one-direction turn's mirror, three even levels at fourth order in the ratios
`0.0648 : 0.526 : 1` and the odd pair at `4` (`TurnBreak.lean`); the mixing derived the identity for every read and
change of read on the record (`MixingAxis.lean`), a convergent finding with Low and Volkas and with Adler; owed: the
read's change from one beat to the next by a part that breaks the copies' turn, whose size sets `V_us` (135), and the
families' pairing (131).

## The record

- `lean/CIRISHolon/TurnBreak.lean`: 8 theorems, zero errors, no `sorry`, no `axiom`. The plant (the variance `329/36`
  made `330/36`, namespace renamed) is refused.
- `light_families/lf_turnone.mjs` (committed before its run, `5e1a02c0`), `lf_turnone.txt`.
