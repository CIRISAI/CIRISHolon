# NU-WEAK: weak isospin extends off the corners by the parity alone; hypercharge does not; the fourth is weak-charged

witness: `NuWeak.isospin_from_parity`, `NuWeak.hyper_needs_corner`, `NuWeak.ext_agree_at_corners`, `NuWeak.rows_parity`,
`NuWeak.count_weak` (`lean/CIRISHolon/NuWeak.lean`: 5 theorems and 4 definitions, zero errors, no `sorry`, no `axiom`; the
planted "an odd word has `4 T3 = 2`" refused by `decide`). Spine: `Forced.forced_iff`, `forcedBit`, `odd_iff_phase`,
`forced_iff_phase`, `reading_forced_sm`; `StraightLine.isospin4`, `hyper12`, `frameCos`; `NuWords.corner_unit`, `fast_cos`,
`third_cos`, `rest_cos`. Campaign 118. A derivation: no stake, no review.

## The record's bits

A walk state is three corner bits and the beat bit. The corner bits are the three step bits of the word (the corner itself:
each momentum `0` or `pi`); the beat bit is the first weak bit; the second weak bit is forced, `w2 = !(beat xor odd)`, with
`odd` the corner's parity, which is the quasi-energy being `pi`, the frame's cosine `-1` (`forced_iff_phase`). Weak isospin is
`4 T3 = sg beat - sg w2`; hypercharge is `12 Y = 3 sg beat + 3 sg w2 + 2 (sg c0 + sg c1 + sg c2)`.

## The answer

**Weak isospin extends; hypercharge does not.** Weak isospin needs only the beat and the parity: `4 T3 = 0` exactly when the
parity is odd, `+-2` when it is even, whatever the step bits (`isospin_from_parity`). Hypercharge needs the step bits
(`hyper_needs_corner`), and the step bits are the corner: at a momentum that is not a corner, hypercharge has no value on the
record. The parity is read from the frame's cosine, which exists everywhere but is `+-1` only at a corner. Three readings of
it agree at every corner, `c = -1`, `c < 0`, `c <= 0` (`ext_agree_at_corners`).

**The rows.** The fast rows (`cos (pi/8)`, between `0` and `1`) and the period-3-or-6 rows (`1/2`) are even under all three
readings, the member and its mirror alike, the cosine being even (`rows_parity`): each carries weak isospin, `4 T3 = +-2`
(`count_weak`). The rest row has cosine `0`, quasi-energy `pi/2`: even under `c = -1` and `c < 0`, odd under `c <= 0`.

**The count of light rows read by the weak force.** The lightest (`1`), the third (`12 + 6 sqrt 3`) and the fourth
(`12 - 6 sqrt 3`) are weak-charged under every reading. The rest row (`4`) is weak-charged under two readings and a weak
singlet under the third. So: four (`c = -1`, `c < 0`) or three (`c <= 0`); under `c <= 0` the three are the lightest, the
third and the fourth, and the rest row, the table's second, is the one the weak force does not read. Neither reading gives
the table's three (`1`, `4`, `12 + 6 sqrt 3`): the fourth is weak-charged under all of them.

**Beside the measured.** The Z resonance counts `2.9840 +- 0.0082` light weak-charged neutrinos (hep-ex/0509008), `2.9963 +-
0.0074` with the improved Bhabha cross section (arXiv:1912.02067), as `NU_WORDS_NOTE.md` cites them from the opened
abstracts. Four weak-charged light rows is excluded by that count; three (`c <= 0`) meets it, with masses `1`, `1.608`,
`22.392` times the lightest: `2.24`, `3.60`, `50.17` meV, a gap ratio `(22.392^2 - 1)/(1.608^2 - 1) = 315.8`, against the
measured `33.3`.

Owed (campaign 118): the parity at quasi-energy `pi/2`, which the corners do not fix; and hypercharge off the corners.

## Ledger

| premise | kind | where |
|---|---|---|
| the forced second weak bit from the beat and the parity | theorem | `Forced.forced_iff`, `forcedBit` |
| the parity is the quasi-energy `pi`, the cosine `-1` | theorem | `Forced.odd_iff_phase`, `forced_iff_phase` |
| weak isospin and hypercharge of a word | definitions | `StraightLine.isospin4`, `hyper12` |
| the cosine is `+-1` at a corner | theorem | `NuWords.corner_unit` |
| the rows' cosines | theorems | `NuWords.fast_cos`, `third_cos`, `rest_cos` |
| the three readings of the parity | definitions (`oddEq`, `oddNeg`, `oddNonpos`) | this file |

## Prior art

The sixteen's charges: Harari, Shupe (1979), and the anomaly-fixed hypercharges (`PRIOR_ART.md` rows C7, C10). The light-
neutrino count at the Z: the LEP and SLD collaborations, and Janot and Jadach, as cited.
