# Rank-6 decompositions of |H>^6: TWO classes, and the board's witness is one of them

**Result.** The eight rank-6 decompositions of `|H>^{⊗6}` on record (the board's `bounds/qubit_H-m6-upper-6.json`, the two files in the stabrank PR, `shot/classes6.txt`'s four, and `g2/vsplit/*.dec.txt`) fall into exactly **two** equivalence classes under the group of order 92,160 (the 6! permutations of the copies, the local Hadamards and complex conjugation), searched exhaustively; the entangling Cliffords that fix the target were not searched and are campaign 50 in `CAMPAIGNS.md`. Holon holds one class that upstream's board witness is not equivalent to; it holds no third. Files `a` and `b` of the PR are the SAME class as each other.

| class | members | equivalent to upstream's board witness? |
|---|---|---|
| 0 (QPG / cat) | upstream `bounds/qubit_H-m6-upper-6.json`; `classes6.txt` `c6-seed-qpg` (the board witness re-entered), `c6-3` (`v6-join-seed110362`) | yes: it contains it. `c6-3` is the board class again, reached by a cyclic copy permutation (the V-split run's "new" `c6-3` was not new) |
| 1 (V-split) | PR file `a` (= `g2/vsplit/qubit_H-m6-rank6-vsplit.json` terms), PR file `b`, `classes6.txt` `c6-seed-g2` and `c6-4` (`v6-join-seed120994`), `g2/vsplit/dec.txt` | **no**: the one class upstream does not hold |

## The group, and its order

A decomposition is a set of six rays (the terms are linearly independent, so the set fixes the coefficients). Equivalence = one set maps to the other under an element of the following group of symmetries of `|H>^{⊗6}` (the entangling Cliffords that fix the target are not in it; they are campaign 50 in `CAMPAIGNS.md`):
- the 6! permutations of the copies;
- per copy, the single-qubit Cliffords fixing `|H>` up to phase: the Bloch axis of `|H>` is (1,0,1)/√2; of the 24 single-qubit Cliffords mod phase exactly **2** fix it, `I` and `H` (computed, `clifford_stabiliser_of_h`);
- complex conjugation (`|H>` is real);
- free reordering and rephasing of terms.

Order `6!·2^6·2 = 92,160`. `find_equivalence` tries every element's image of one term against the other set, then verifies the whole image; a `None` is therefore a proof. Code: `engine/crates/holon/src/stabequiv.rs`, tests `tests/stabequiv.rs` (plants: image under a random element is EQUIVALENT with a reproducing element; one altered term, or S on one copy, is NOT), example `stabequiv_census`. Each witness sums exactly to `|H>^6` (exact solve over Z[i], re-accepted in the ledger ring); the coefficients the two PR/board files wrote reproduce `|H>^6` in Q(ζ8) exactly (the PR file `b` ones, `1/2,1/2,1/2,√2/4,1/2,-√2/4`, with normalised terms).

## Invariants

All eight share the same invariants: normalised coefficient moduli `|c| = 1/2 (x4), √2/4 (x2)`, and the same Gram-modulus multiset (11 orthogonal pairs, 4 pairs with `|<s_i|s_j>|^2 = 2^-5`). **They do not separate the two classes**; only the search does. Term dimensions are NOT a group invariant (a Hadamard on one copy changes a term's dimension): class 0 appears as `[1,2,5,5,6,6]`, class 1 as `[2,3,5,5,6,6]` (a) and `[1,4,4,5,5,6]` (b), the last two being the same class.

## What the September record got wrong

- `QVM_RANK1_RESULTS.md` says "two classes": **right**. Its second class was given the dimensions `[1,4,4,5,5,6]`, but file `a` has `[2,3,5,5,6,6]`: **both are that class** (dimensions vary within a class). No contradiction in the class itself, only in describing it by one dimension pattern.
- `shot/run.log` "m6: 4 classes" counts four harvested term sets, not classes: they are two classes, two sets each (`c6-3` is the board class; `c6-4` is the V-split class).
- The stabrank PR draft's "two further witnesses with different term-dimension patterns" overstates: files `a` and `b` are one class, and the dimension patterns say nothing about distinctness. The accurate claim is one class not on the board.
