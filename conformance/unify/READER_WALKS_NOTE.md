# A reader that walks: its turn between reads moves its branches, and the two words' reads still commute with the copies' turn

Campaign 135. 2026-12-15. A derivation, landed as `lean/CIRISHolon/ReaderWalks.lean` and this page; branch
`unify/kept-mixing`. It follows `KEPT_MIXING_NOTE.md`.

## The finding

**When the reader is a thing of the walk and its own beat turns its bit between reads, the read the walker meets in the
next beat depends on what the reader took in this one, and still every such read is `alpha (1 - P) + beta P + gamma A`
for numbers set by the reader. These commute with one another and with the copies' turn** (`span_comm`,
`span_commutes_turn`, `difference_commutes_turn`). So the down word's read in this beat and the up word's read in the
next differ by a part that commutes with the copies' turn, and on the untouched walk the mixing stays the identity:
angles `0`, `0`, `0`, phase `0`, against `0.22431`, `0.0411`, `0.00382`.

## The pieces, smallest first

1. **The coupling.** `exp(-i theta A (x) B)` with `A^2 = P` and `B^2 = 1` is `(1 - P) (x) 1 + P (x) cos theta - i A (x)
   sin theta B`, because `(A (x) B)^2 = P (x) 1`.
2. **The reader walks.** Between two reads the reader's own beat turns its bit by a unitary `R` on the reader alone. The
   next read's axis is `R^dagger B R`: it no longer commutes with the first read's, so the branches are not conserved,
   and the read the walker meets in the next beat depends on the reader's state after this one. This is the case the
   kept reader of `KEPT_MIXING_NOTE.md` left open.
3. **What the walker meets is always in one small algebra.** For any reader state `psi` and outcome `j`, the walker meets
   `<j| coupling |psi> = alpha (1 - P) + beta P + gamma A`, with `alpha = <j|psi>`, `beta = cos theta <j|psi>`,
   `gamma = -i sin theta <j|B|psi>`. The reader's turn `R` acts only on `psi`, `j` and `B`: it changes the three numbers,
   never the three operators.
4. **The algebra is closed and commutative** (`span_mul`, `span_comm`): a run of reads with the reader turned between
   them by anything meets the walker as one element of it, and the up word's read commutes with the down word's.
5. **It commutes with the copies' turn** whenever `P` and `A` do (`span_commutes_turn`), which the record's reads do
   (`OwedPay.rate_commutes`); so does the difference of the two words' reads (`difference_commutes_turn`).
6. **So** on the walk with no turn of its own the two words' forms are diagonal on the class vectors
   (`MixingAxis.common_mass_states`) and the mixing is the identity.

## What is left

The walker's own walk, turned (`LightFamilies`, `TurnBreak`), does break the copies' turn, and with a walking reader the
up and the down word meet different numbers `(alpha, beta, gamma)`. The forms are then `W_eps S_up` and `W_eps S_down`.
At the closed form's order the light vectors do not depend on the read at all (`LightFamilies.compressed_eigvec`,
`kvec_orth`: they are `h_J / (theta_J - mu)`, the copies' phases and the heavy weights, with no read in them), so the
mixing is the identity at that order too. What is left is one statement: **the next order in the turn**, where the
copies' spin vectors split and the read's numbers enter the light vectors, at the size the walking reader's
beat-to-beat change of `(alpha, beta, gamma)` gives. That is a derivation at second order in the six-spin form, owed
(135).

## Prior art and convergent findings

As in `MIXING_AXIS_NOTE.md` (Low and Volkas; Adler: one diagonalising matrix for both sectors). The form of a coupling
`exp(-i theta A (x) B)` with `A^2` a projector is elementary; no source is credited for it.

## The record

- `lean/CIRISHolon/ReaderWalks.lean`: 4 theorems, zero errors, no `sorry`, no `axiom`. The plant (`span_mul`'s `beta beta' + gamma gamma'`
  made `beta beta' - gamma gamma'`, namespace renamed) is refused (exit 1).
