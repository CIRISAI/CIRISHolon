# The mixing with one reader kept across the beats: the up and the down word meet one read, so the mixing stays the identity

Campaign 135. 2026-12-15. A derivation, landed as `lean/CIRISHolon/KeptMixing.lean` and this page; branch
`unify/kept-mixing` from `origin/main` at `c5c9e542`. It reads `ReadStack.lean` and `KEPT_READ1_STAKE.md` (branch
`unify/weak-read`), `MixingAxis.lean` and `TurnBreak.lean`.

## The finding

**On a reader kept across the beats, the down word's read in this beat and the up word's read in the next are one
operator on the walker, so their difference is zero, it commutes with the copies' turn, and the mixing stays the
identity** (`kept_no_difference`): angles `0`, `0`, `0`, phase `0`, against `0.22431`, `0.0411`, `0.00382`.

## The pieces, smallest first

1. **The read.** The reader bit meets the walker through `exp(-i theta A (x) sigma_x)`, `A = P_on s_n`, `A^2 = P_on`
   (KEPT-READ-1). It is diagonal in the reader's `sigma_x` basis: on `sigma_x = r = +-1` it is the walker's operator
   `V r theta = 1 - P + cos theta P - i r sin theta A`. A read never changes the reader's `sigma_x` value, so a reader
   started in `|0>` sits on each branch with weight one half for good, and tracing it gives the even mix of the two walks.
2. **The kept reader stacks its turns** (`branch_stack`: `V r theta V r theta' = V r (theta + theta')`), the operator
   form of `ReadStack.turn_step`. Three turns of `pi/12` are the quarter turn: the record is written whole at the beat.
3. **What differs between the two words' reads.** The up word is read one beat after the down word (`TurnBreak.beat_bit_is_a_beat`).
   On a branch the read it meets is `V r theta`, which carries no beat index and no trace of the reads before it
   (`branch_same_read`): what the kept reader carries across the beats is its record, the overlap `cos (2 n theta)`
   between the records of the two values of `A`, and that is a property of the reader, not of the operator the walker
   meets. The difference of the two words' reads is zero (`kept_no_difference`).
4. **It commutes with the copies' turn.** Zero commutes with everything; and each branch read commutes with the turn
   whenever `A` and `P` do (`branch_commutes`), which the record's reads do (`OwedPay.rate_commutes`).
5. **So the mixing is the identity**, as for every read on the record (`MixingAxis.common_mass_states`).

## The statement that would make it otherwise

Unchanged: the read the walker meets differs from one beat to the next by a part that breaks the copies' turn. A kept
reader changes the reader's record from beat to beat, not the operator the walker meets; a change of the operator needs
a reader whose state enters the coupling, `exp(-i theta A (x) B)` with `B` not commuting with the reader's own turn
(`sigma_x` here), so that the branches are not conserved.

## Prior art and convergent findings

As in `MIXING_AXIS_NOTE.md`: Low and Volkas, Phys. Rev. D 68, 033007 (2003), hep-ph/0305243, and Adler, hep-ph/9711393,
convergent findings, credited (one diagonalising matrix for both sectors, so the mixing is the identity). That a
coupling diagonal in the ancilla's basis leaves the ancilla's value conserved and the system in an even mix of two
unitary evolutions is the standard pointer-basis structure of a measurement coupling; no source opened for it here, so no
credit is claimed.

## Proposed cell text

Unchanged from `TURN_BREAK_NOTE.md`, with the kept reader added to the reads on which the mixing is derived the identity
(`KeptMixing.lean`).

## The record

- `lean/CIRISHolon/KeptMixing.lean`: 4 theorems, zero errors, no `sorry`, no `axiom`. The plant (`theta + theta'` made
  `theta - theta'` in `branch_stack`, namespace renamed) is refused.
