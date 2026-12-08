# SIXTEEN-FORCED-1 stake: is the reading of the sixteen forced by the walk? (campaign 137)

DRAFT 2026-12-07. To be committed alone before any code is written or run.

## The question

FRAME-SIXTEEN-1 (`FRAME_SIXTEEN1_RESULTS.md`) reads one generation from five bits `(s1, s2, s3, w1, w2)` with even
parity. Its code (`frame_sixteen.rs`, line 83) uses signs `+-1`: `Q = w1/2 + (s1 + s2 + s3)/6`, `T3 = (w1 - w2)/4`,
`Y = Q - T3`, even parity meaning the product of the five signs is `+1`. Here every bit `x` in `{0, 1}` stands for the sign
`2x - 1`; then `Q = w1 + |s|/3 - 1` in bits, and even parity is `s1 XOR s2 XOR s3 XOR w1 XOR w2 = 1`. The walk supplies the charges (the read moments, S1) and so `|s|` and `w1`; it does not supply `w2` or the
parity. GENERATIONS1 (`GENERATIONS1_RESULTS.md`) gives the three-axis walk's 8 Weyl nodes at the corners
`n = (n1, n2, n3)` in `{0, pi}^3`, quasi-energy `eps(n) = pi` iff `n1 + n2 + n3` is odd, and under the symmetric step
the orbits `1, 3, 3, 1` by the number of pi's `|n|`.

## The hypothesis (the session lead's, written before any run)

The colour bits are the node's corner bits, `s = n`; the beat bit is `w1 = b` (the read sector of FRAME-SIXTEEN-1's S1);
and the second weak bit is **`w2 = NOT (b XOR e)`**, `e = 1` iff the node sits at quasi-energy `pi`. Then the even
parity of the five signs is the identity `e = n1 XOR n2 XOR n3`, a fact of the walk, and nothing is read off the charges.
Seen before this stake: that `e` is the parity of the corner bits (GENERATIONS1, N1). Nothing else has been computed.

## The enumeration (exact, integer and rational arithmetic, `holon-baryo/examples/sixteen_forced.rs`)

The 16 walk states are the pairs `(n, b)`: 8 nodes by 2 beat bits. A reading sets `s = n`, `w1 = b` (tier 0) and `w2`
as a Boolean function of walk labels. Three tiers of what `w2` may depend on, each enumerated in full:
- **T-INV:** a function of the labels the symmetric step's exact group leaves fixed on every node: `(b, |n|)`
  (`e` is `|n| mod 2`). `2^8 = 256` functions.
- **T-ORD:** a function of `(b, |n|, chi)`, `chi` the node's chirality for the walk of the record (order 1, 2, 3:
  `chi = sign cos q2`, GENERATIONS1). `2^16 = 65,536` functions (a function on the 16 states' label triples).
- **T-ALL:** any function of `(n, b)`: `2^16 = 65,536` functions.
And a tier on the identification itself:
- **T-ID:** `s` any of the 48 signed permutations of `n` (axis permutation times complement pattern), `w1 = b` or
  `NOT b`; `w2` over T-INV. `48 x 2 x 256 = 24,576` readings.

A reading **passes** when: (P1) the 16 words are distinct; (P2) the multiset of `(T3, Y)` is exactly one generation's
(FRAME-SIXTEEN-1 S2's table); (P3) the anomaly sums `Sum Y`, `Sum Y^3`, `Sum Y` over the doublets, `Sum Y` over the
coloured words are all exactly `0`; (P4) the charge `Q` of each state equals its walk read-moment charge
`b + (3 - j)/3 - 1` with `j` the step count read, identified as `j = 3 - |n|` (S1's table), so that the walk sets `Q`
(with `s = n`, `w1 = b` this is `w1 + |s|/3 - 1`, the same `Q`; P4 bites in T-ID).

## Gates (green before any read)

- **G-NODES.** The 8 corners, `eps` and `chi` regenerated from `holon_unify::generations` and equal to GENERATIONS1's N1
  table, 8 of 8.
- **G-TABLE.** At the hypothesis, the `(T3, Y)` multiset printed and equal to S2's; the four anomaly sums `0`.
- **G-COUNT.** The tiers enumerate exactly 256, 65,536, 65,536 and 24,576 readings.

## Plants (each must fail P2 or P3, printed)

- **K1** `w2 = b` (no node bit): every `T3 = 0`.
- **K2** `w2 = b XOR e` (odd parity): FRAME-SIXTEEN-1's odd-parity plant, a different multiset.
- **K3** `w2 = NOT (b XOR n2)` (chirality in place of quasi-energy): must be printed whatever it gives; it is a candidate,
  not a plant, if it passes, and is counted in T-ORD.

The sector the plant acts on is the reading of `w2` (and for K1, its node dependence), the carrier P2 and P3 read; each
plant is nonzero in it: it changes `w2` on at least 8 of the 16 states.

## Branches (exactly one, in this order)

- **NOT READ:** a gate red.
- **FORCED:** in T-INV exactly the hypothesis passes, up to the symmetry that exchanges the two weak bits with a
  conjugation of the whole generation (`w2 -> NOT w2` together with `w1 -> NOT w1` and every charge negated is the
  antiparticle reading; it is counted as the same reading and printed); and in T-ID every passing reading is the
  hypothesis composed with an axis permutation (colour relabelling) or that conjugation.
- **FEW:** not FORCED, and the passing readings in T-INV number 2 to 8 up to those symmetries: each printed with its
  rule.
- **NOT-FORCED:** more than 8, or the hypothesis fails P2 to P4.

T-ORD and T-ALL are reported beside the branch: how many readings pass once the walk's order-dependent label or any
function of the node is allowed. They measure how much the restriction to the walk's invariants does.

## Prediction (the session lead's)

FORCED. The parity is the quasi-energy, and the second weak bit is the beat bit read against it.

## What is not claimed

That the corner bits are colour is the identification T-ID tests over its 48 x 2 alternatives; that the beat bit is
`w1` is FRAME-SIXTEEN-1's S1. FORCED says: given those, the walk's invariants admit one reading.

misfits: contacts M-BARE-CHARGE (the charges are the generation's quantum numbers, not a coupling), M-PARITY-PROTECT (the parity is not imposed: it is read as the quasi-energy, and K2 breaks it), M-PLANT-OBS, M-PLANT-SECTOR (discharged above), M-LABEL-WITHOUT-MECHANISM (the parity is tied to the quasi-energy, a walk observable; the run tests whether any other label would do), M-POPULATION-CHOICE (the tiers are enumerated in full), M-THIRDS (the thirds are S1's measured read moments).

witness: none (an exact finite enumeration; nothing mechanized in Lean)
