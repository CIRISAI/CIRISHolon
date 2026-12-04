# REVIEW_6: confirming read of HELD-READS-1 v6 and HELD-READS-2 v6

Nothing computed at lattice 32. E9's number checked off the staked point by direct summation, and at the staked parameters (`h = 0.02`, `ell = 16, 32, 64`) by formula only.

## REVIEW_5 items

| item | status |
|---|---|
| R5-1 plants versus the null-read gate | closed: "Run order" in HELD-READS-1 v6 puts the null gate on the true sets, each plant in its own later run with the null gate disabled, the gate reading red by design for (xiii) and (xiv); (xiv) now has "distinct" modes (`E = 5, 5`) and the word-place half reports `1` at place `5` |
| R5-2 P7 two comparisons | closed: (a) same code path, `5e-9` (immaterial between `1e-14` and `5e-9`), (b) printed record, `1e-6` |
| R5-3 free targets under a smooth read | closed: E6 is uniform-read only; E9 states the opposite for a position-dependent read; the "Light and free modes" paragraph says so |
| R5-4 C2 | closed: free targets staked at `2.5 %`, non-free reported against the two-species model with no bar; the discretisation basis is dropped and the physical approximation (packet spread, uniform factor `~1.006`) named |
| R5-5 pairing | closed: stated as a choice; three paired rows, the diagonal on three ring axes, one unpaired control (`e_1`, ring axis `2`); the pair is in every header |

## E9's number

Independent summation of `sum_x (1 - c(x, x+1))` over the discrete raised-cosine ramp, `e(x) = exp(-h s(x))`, `s = sin^2(pi x/(2 ell))`, `h = 0.02`:

| `ell` | direct sum | `(pi^2/32) eps/ell` | v6 text |
|---|---|---|---|
| 16 | `3.833e-4` | `3.817e-4` | `3.8e-4` |
| 32 | `1.918e-4` | `1.909e-4` | `1.9e-4` |
| 64 | `9.59e-5` | `9.54e-5` | `9.5e-5` |

Sharp edge: `1 - sqrt((1+e)/2) = 4.96e-3` (v6: `5.0e-3`). `eps = 1 - exp(-0.02) = 0.019801` (v6: `0.0198`). The formula and the quoted figures agree with the direct sums to `0.5 %` (the discrete ramp is `0.4 %` above the continuum prefactor), which is the "about" of the text. The numbers are right.

One wording NOTE (R6-1): E9 says the figure is "the loss of a free packet's bond weight in one transit of one ramp ... times the packet's bond weight at the ramp". The sum `sum (1 - c)` is the loss per beat per unit bond weight carried on every ramp bond (a steady wake). For a single packet of weight `w` crossing the ramp the loss over the whole transit is that figure times `w` divided by the sites per beat (`6 |v_a|`: three frames, two sites per cell), because the packet sits on a given bond for `1/(6|v_a|)` beats. Say "per beat, per unit bond weight on each ramp bond"; the staked quantity (steady-state `Delta Z_read` per beat) is the first reading and is right.

A second observation (R6-2, NOTE): the unpaired control row (read `e_1`, ring axis `2`) has free modes of the axis-wave kind only along axis `1`, which have `v_2 = 0` and so no downstream side; C2 is staked only for free targets with `|v_a| > 0.3` along the ring axis, so that row has C2 reported unless it holds another free class with `v_2 != 0`. This is consistent with the stake ("other classes are reported"); state it in the row's note so the reader does not look for a C2 value there.

## Whole-document read

HELD-READS-1 v6: Result A exclusive and exhaustive; Result B flags per read are each true or false, independent, with word-exclusive counts reported; B0 and the run order consistent (gates and null read on true sets, then results, then plants in separate runs; an unmoved plant flag is B0 for the campaign); P1 to P7 each hold or not, with P7's two comparisons named; H-same / H-costlier; Hs-aligned / Hs-not-aligned. No run falls in no branch or two. HELD-READS-2 v6: gates G1 to G12, plants (i) to (xi), Q0; Q exclusive and exhaustive over smooth rows; C1 to C3 each one outcome (C2 for free targets, with the rule for classes outside); E4 to E9 consistent (E6 uniform only, E9 for non-uniform). No contradictions found between the two documents (the speeds, places, units, `h`, `a`, and the free-mode claims are the same in both).

## Verdicts

- **HELD-READS-1 v6: CLEAN.**
- **HELD-READS-2 v6: CLEAN**, with the two NOTES R6-1 and R6-2 (wording only; neither changes a bar, a branch or a gate).
