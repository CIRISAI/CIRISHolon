# WORD-STAB-1 results: the four-bit word states against the 36,720 stabilizer states

Stake `WORDSTAB1_STAKE.md` (8d319a68), frozen after one adversarial review and committed alone
before the instrument (ec16a49b). Instrument `engine/crates/holon/examples/wordstab.rs`; output,
unedited, `WORDSTAB1_RUN.txt`. Run 2026-12-02, 16 threads, 20 min 29 s wall.

## The result

**Branch B3. No cube-root word state has stabilizer fidelity below 1/4: every one of the
14,348,907 is aligned. The family's exact minimum is `F = (2 + sqrt(3)) / 8 = 0.466506...`,
attained by exactly 90,720 states. None sits at exactly 1/4.**

The minimum is nearly twice the threshold. On this family, a four-bit word beside its mirror
has exactly the fidelity of the word squared: multiplicativity holds for all of it.

## Gates and plants (all pass)

| | staked | read |
|---|---|---|
| G1 | 36,720 states, entries in `0, 1, i, -1, -i` | 36,720; by support 1, 2, 4, 8, 16: 16, 480, 4,480, 15,360, 16,384 |
| P1 | `f = 0` reads 1 | 1 |
| P2 | the charge word state reads `(26 + 15 sqrt 3)/64` | `(P, Q, k) = (208, 120, 4)`, that value, `0.812199` |
| P3 | `f = 0` without `|+>^4` reads 1/2 | 1/2 |
| P4 | 64 members, invariant under permutation and flip; screen = exact to `1e-12` | holds |
| P5 | charge state and 8 images: below 13/16 yes, below 81/100 no | holds |
| G2 | nothing below 0.23636 | holds |
| G3 | screen = exact on the 64 lowest | holds |
| G4 | design sums 2295, 270, 45 | holds |
| count | 7,174,454 screened | 7,174,454 |

## The numbers

- Exact minimum: `32 * 2^3 * F = 64 + 32 sqrt(3)`, `F = (2 + sqrt 3)/8`. One minimiser:
  coefficients `[1, 1, 1, 0, 2, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0]` on the monomials of masks 1 to 15
  (`f = x0 + x1 + x0 x1 + 2 x0 x2 + x0 x1 x2 + x0 x1 x3`).
- 45,360 screened states were evaluated exactly (every state within `1e-9` of the screen's
  minimum); all 45,360 attain the exact minimum, which is 90,720 of the full family with
  conjugates. The log's line "states with screened F < 0.26: 45360" counts that same list (the
  tie class is appended to it before printing); no state screened below 0.26.
- The charge word state, `f = 2 (x1 + x2 + x3)`: `F = (26 + 15 sqrt 3)/64 = 0.812199`.
- Screened `F` by bins of 0.05: `[0.45, 0.50)` 1,583,568; `[0.50, 0.55)` 3,248,000;
  `[0.55, 0.60)` 1,270,648; `[0.60, 0.65)` 708,920; `[0.65, 0.70)` 291,560; `[0.70, 0.75)` 42,828;
  `[0.75, 0.80)` 26,868; `[0.80, 0.85)` 1,836; `[0.85, 0.90)` 210; `[0.90, 0.95)` 15; `[0.95, 1]` 1.
- My prior, written in the stake: `none`, minimum between 0.25 and 0.45. The outcome is `none`;
  the minimum is just above that range.

## What it licenses, and what it leaves

Every cube-root word state on four qubits is stabilizer-aligned, and `(2 + sqrt 3)/8` is the
family's banked minimum. This says nothing about all 4-qubit states: STABFID-6B's question is
still open. For 6B, as the stake said before the run: an exact family minimum and its minimiser
are now on the record, and how 6B's freeze takes that is the lead's ruling. No state from this
run may be added to 6B's starts.

The result is a fact about the magic of these states. It is not evidence for or against the
frame's reading of charge.
