# NU-ORDER: step 4's order does not fix the member; the direction does, and one sign gives the table

witness: `NuOrder.order_blind`, `NuOrder.with_table`, `NuOrder.against_table`, `NuOrder.dominant_weight_close`
(`lean/CIRISHolon/NuOrder.lean`: 8 theorems and 2 definitions, zero errors, no `sorry`, no `axiom`, no hypothesis beyond each theorem's own
statement; the planted bound `x^2 / (8 b^2)` refused by `linarith`). Campaign 118. A derivation: no stake, no review.

## The answer

**Refuted as a consequence of step 4.** H-MEMBER (the third neutrino's mass is the matter-order reading, `w = 1`) does not
follow from step 4's order. Read in matter's order a pattern moving at `v` gives `ruleMass v`; read in antimatter's order it
is its CPT image, moving at `-v` (`NuOrbits.cpt_v`), and gives `ruleMass (-v)` (`anti_is_matter_neg`). The third orbit's two
patterns are both patterns of matter, read in matter's order at `22.392` and `1.608` (`third_both_matter`). Over every orbit
the pair of matter readings is the pair of antimatter readings (`order_blind`). Matter's frame and antimatter's are conjugate,
`F U = F (U F) F^-1`, one spectrum (`frames_conjugate`). So no definition by the order alone picks a member: the pick is the
pattern's direction against the read.

**One direction gives the whole table.** With one sign for every orbit, "matter rides with the read" (`with_table`): the
first orbit's matter pattern has `g = 0`, the heavy state, and the orbit's light state is its CPT image, the lightest
(`1`), the seesaw pair of `NuOrbits.image_lightest_heavy`; the second `4`; the third `12 + 6 sqrt 3 = 22.392`. Masses `2.24`,
`8.96`, `50.17` meV, sum `61.37`, gap ratio `33.361`. "Matter rides against the read" (`against_table`): the first orbit's
matter pattern is the lightest itself; the second `4`; the third `12 - 6 sqrt 3 = 1.608`, gap ratio `0.106`. So the sign
that seemed to differ between patterns is one sign: under `s = 1` the first orbit's matter pattern is the heavy state and its
light state is the seesaw image, and the third orbit's matter pattern is light already.

**The carrier.** A level of definite mass holds matter's order with weight `w = (1 + |b| / r) / 2` on its matter-dominant
level; with the read's mass on, `w < 1` and `1 - w <= x^2 / (4 b^2)` (`dominant_weight_close`). The third orbit's level is
the matter order alone exactly when the read's mass is off, and within `x^2 / (4 b^2)` of it for a pattern moving at
`|b| = (2/3)^(1/2)`.

**What stays owed (campaign 118).** The direction `s = 1`: that matter rides with the read. With it, H-MEMBER and the table
are one definition; without it, step 4 leaves the two members symmetric.

## Ledger

| premise | kind | where |
|---|---|---|
| matter's frame `U F`, antimatter's `F U` | step 4, derived | `Locks.antiparticle_frame` |
| the CPT image moves at `-v` | theorem | `NuOrbits.cpt_v` |
| `ruleMass` at `-1, 0, +-3^(-1/2)`; `g = 0` is the heavy state; the lightest's image is the heavy state | theorems | `Locks`, `NuOrbits`, `NuMember` |
| the gap ratios | theorems | `Locks.gapRatio_bounds`, `NuMember.against_gap` |
| a level's matter weight; strict with the read's mass on | theorems | `NuOrbitMember.matter_weight`, `weight_strict` |
| the reading in each order is the rule's mass at the image's speed | definition (`matterRead`, `antiRead`) | this file |

## Prior art

CPT and the antiparticle as the particle run backward: Lüders (1954), Pauli (1955), Stueckelberg (1941), Feynman (1949), as
`NU_ORBITS.md` cites them. The seesaw: Minkowski; Gell-Mann, Ramond and Slansky; Yanagida; Mohapatra and Senjanovic. That
equal spectra for a frame and its reverse is the CPT equality of masses is theirs. Searched (`NU_MEMBER_NOTE.md`, web search
summaries): no work assigning a conjugate pair to two masses by a direction was found.
