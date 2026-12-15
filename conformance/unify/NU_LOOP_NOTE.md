# NU-LOOP: the nodes' handedness sums to zero; the looping's direction does not give the table

witness: `NuLoop.v_mirror`, `NuLoop.dot_mirror_kept`, `NuLoop.rows_middle`, `NuLoop.rows_colour`, `NuLoop.table_not_a_sign`,
`NuLoop.node_sum`, `NuLoop.node_sum_by_sector`, `NuLoop.corner_hand_vs_parity` (`lean/CIRISHolon/NuLoop.lean`: 10 theorems
and 6 definitions, zero errors, no `sorry`, no `axiom`; the planted "corner handedness follows the parity" refused by
`decide`). Host arithmetic: `nu_loop/nodes.mjs`, output `nu_loop/nodes.txt`. Campaign 118. A derivation and an
arithmetic record: no stake, no review.

## The nodes

The beat's 36 nodes (`lorentz3c_runs/geometry/NODES.md`) carry the handedness `sign det (d v_i / d k_j)`, `v` the odd part of
`U = s - i v . sigma`, by central differences on the beat as fifteen quaternion turns (`nodes.mjs`):

| orbit | nodes | `U` | handedness |
|---|---|---|---|
| origin | 1 | `+1` | `+1` |
| `(+-pi/3) e_a` | 6 | `-1` | `-1` |
| `(+-2pi/3) e_a` | 6 | `+1` | `+1` |
| `pi e_a` | 3 | `-1` | `+1` |
| `(pi, pi, 0)` | 3 | `+1` | `-1` |
| `(pi, pi, pi)` | 1 | `-1` | `-1` |
| `(+-pi/2)^3` | 8 | `+-1` | `-1` |
| off-axis `theta eps`, `(pi - theta) eps` | 8 | `-1` | `+1` |

**They add to zero** (`node_sum`), and to zero in each quasi-energy sector, `U = +1` and `U = -1` (`node_sum_by_sector`).
CONVERGENT FINDING: Nielsen and Ninomiya's theorem that a lattice's Weyl points come in pairs of opposite handedness, net
zero (Nucl. Phys. B 185, 20 (1981); credited in `PRIOR_ART.md` rows C22 and C67; the publisher's page refused the fetch,
so the source was not opened for this note).

**The corners against the record's weak bit.** At the eight corners the handedness is `+1` with at most one `pi` and `-1`
with two or three; the record's parity (`Forced.odd`, the quasi-energy `pi`) is the number of `pi`s mod 2. Corners of equal
parity carry opposite handedness, and corners of equal handedness carry opposite parity (`corner_hand_vs_parity`): the second
weak bit is not a function of the handedness, nor the handedness of the bit.

## The looping off the corners

The frame's odd part is `v = (c1 c2 s0, c2 s1, s2)` (`NODES.md`, finding 1). The mirror that takes the third row to the
fourth, the walk's CPT, sends it to `(v0, -v1, v2)` (`v_mirror`): `n . v` is odd only along the middle axis, and even along
every spin axis with `n_1 = 0`, the axes step 4's CPT keeps (`dot_mirror_kept`).

| row | along the middle axis | along colour's axis (times `sqrt 3`) |
|---|---|---|
| fast, with (heavy state) | `+sin (pi/8)` | `+sin (pi/8)` |
| fast, against (lightest) | `-sin (pi/8)` | `-sin (pi/8)` |
| period 3 or 6, with (third) | `+sqrt 2 / 2` | `1/2 + sqrt 2 / 2` |
| period 3 or 6, against (fourth) | `-sqrt 2 / 2` | `1/2 - sqrt 2 / 2 < 0` |
| rest (second) | `0` | `1` |

(`rows_middle`, `rows_colour`.) Read as the weak bit, the sign gives, among the light rows: along the middle axis, `+` the
third alone, `-` the lightest and the fourth, the rest row neither; along colour's axis, `+` the rest row and the third, `-`
the lightest and the fourth. The first orbit puts the heavy state and the lightest on opposite sides, as it puts the third
and the fourth. The table's lightest and third sit on opposite sides on both axes (`table_not_a_sign`): no sign convention
gives the table's three.

## What the record holds

The record's weak bit is defined from the beat and the parity of the quasi-energy (`Forced.forced_iff_phase`), even in the
momentum. Its extension by continuity is `NuWeak`'s, which is even. The looping's sign is an odd quantity the record does
not use for the weak bit. The sentence the record does not hold: "the weak read of a pattern is the sign of `n . v`". With
it: the light rows read by the weak force are one or two (middle axis), or two (colour axis), never the table's three.

## Ledger

| premise | kind | where |
|---|---|---|
| the frame's closed form, `s` and `v` | the record's algebra | `NODES.md`, finding 1 |
| the 36 nodes and their `U` | the record's computer algebra | `NODES.md`, findings 2 and 3 |
| the handedness at each node | host arithmetic (run) | `nu_loop/nodes.mjs`, `nodes.txt` |
| the walk's CPT is the mirror of the middle momentum | theorem | `TravelCPT.travel_transpose` |
| a CPT-kept spin axis has `n_1 = 0` | the record's argument | `NU_DOSE1_STAKE.md`, "The read" |
| the corner parity | definition | `Forced.odd` |

## Prior art

Node handedness and its zero sum: Nielsen and Ninomiya (1981), credited in `PRIOR_ART.md` rows C22 and C67 (not opened
here: the publisher refused the fetch). Topological phases of discrete-time quantum walks: T. Kitagawa, M. S. Rudner, E. Berg
and E. Demler, "Exploring Topological Phases With Quantum Walks", Phys. Rev. A 82, 033429 (2010), arXiv:1003.1729 (abstract
opened: quantum walks "can be engineered to realize all of the topological phases which have been classified in one and two
dimensions"); a geometric phase of a walk was not in the opened abstract.
