# SIXTEEN-FORCED-1: the reading of the sixteen is forced by the walk (campaign 137)

2026-12-07. A derivation with an exact run: `engine/crates/holon-unify/examples/sixteen_forced.rs`, output
`sixteen_forced1/run.txt`. The draft stake (`sixteen_forced1/draft_stake_before_review.md`) went to a blind reviewer
before any code, who showed by enumeration that its outcome could not fail: the uniqueness below is arithmetic. It was
rewritten as this derivation.

## The result

**Once the walk's corner bits are the colour bits and the beat bit is the first weak bit, the second weak bit and the
parity rule are forced: of all 65,536 ways to assign the second weak bit to the 16 states, exactly one gives a
generation's weak isospin and hypercharge, and that one is the walk's own label, the node's quasi-energy read against
the beat. The colour identification is forced by the walk's measured charges: of 96 ways to assign the bits, the six
colour relabellings alone give the walk's read-moment charges.** Nothing in the sixteen is read off the charges any more.

## The pieces

Bits stand for signs (`1` is `+1`). A word is `(s1, s2, s3, w1, w2)`; `Q = w1/2 + (s1 + s2 + s3)/6`, `T3 = (w1 - w2)/4`,
`Y = Q - T3` (FRAME-SIXTEEN-1's code, `frame_sixteen.rs`). The 16 states of the walk are the 8 Weyl nodes
(`GENERATIONS1`) times the 2 beat sectors (`FRAME_SIXTEEN1_RESULTS.md`, S1).

| step | result |
|---|---|
| colour = corner bits, `w1` = beat bit; `w2` any function of the 16 states | **1 of 65,536** gives one generation's `(T3, Y)`; its anomaly sums are all `0` |
| that one function, on the split walk of the record | `w2 = NOT (b XOR e)`, `e` = the node sits at quasi-energy `pi`; the walk has `e` = parity of the corner bits at all 8 nodes, so the five signs' even parity is a fact of the walk |
| the same, on the symmetric step (the three axes equal) | the quasi-energy is `0` at every node, and the **chirality** is `-1` exactly at odd corner parity: the same function is the beat read against the chirality |
| which identifications of colour and beat give the walk's charges (`Q = b + |n|/3 - 1`, S1) | 96 tried (6 axis orders x 8 complement patterns x `w1 = b` or not); all 96 admit some `w2`, **6 meet the walk's charges**: the axis permutations, which are colour relabellings |
| plants | `w2 = b`; `w2 = b XOR e` (odd parity); `w2` from the chirality on the split walk: each fails |

## What it changes

FRAME-SIXTEEN-1 closed with "the rule is read off the charges, not yet forced by the walk". It is now forced: the three
colour bits are the node's corners, fixed by the walk's charges; the first weak bit is the beat; the second weak bit is
the beat against the quasi-energy (on the walk of the record) or the chirality (on the symmetric step); and the parity
that makes it one anomaly-free generation is the walk's own identity between the corner parity and that label. The
convergence with the spinor construction of SO(10)'s sixteen (Wilczek and Zee) now runs from the walk itself.
