# I. The cubic quantum walk: causal propagation, dispersion and exact returns

[Part I · Exact microscopic structure](README.md) · [Next: the beat](II.md)

**Question.** Which patterns can travel at the front of a reversible cubic walk, and which return exactly to their initial state?

## Argument

One frame consists of five conditional translations in palindromic order. In the frame convention of the original papers, the two-component matrix is $U(k)=ABCBA$ and its eigenphases satisfy

$$\cos\omega=\cos k_1\cos k_2\cos k_3.$$

The simplest way to see the speed bound is to differentiate away from the band crossings. Write $a_i=\cos^2 k_i$. The squared speed is the sum of $(1-a_i)a_j a_k$ over cyclic indices, divided by $1-a_1a_2a_3$. The numerator counts exactly one failure in three independent Bernoulli trials of success probabilities $a_i$; the denominator counts at least one. Their ratio cannot exceed one. Along an axis the bound is attained. Treat the singular points by the band analysis, and prove the support bound separately in real space.

## Manuscript order

1. Define the cell, frame, momentum domain and the two shift units. Give the fixed spin rotation and axis relabelling relating the walk to Cedzich, Joye, Werner and Werner. Credit Strang splitting and the palindromic construction of Fillion-Gourdeau, MacLean and Laflamme.
2. Prove the one-cell support bound and distinguish it from the Euclidean group-speed calculation. Use the inner offset family to show why the symmetric member is special. Keep the nonperiodic offset domain explicit.
3. On $k_j=2\pi n_j/L$, reduce exact return to a root-of-unity question. Carry over the cyclotomic argument and the exceptional periods from the original proof.
4. Count periods and speeds, including degeneracies and rest. Separate single-frame proofs from the computed three-frame comparison that motivates II.

## Decisive check

On the 32-grid, 6,208 of 32,768 modes return. Their periods are 1, 2, 3, 4, 6, 8, 16 and 32. The off-axis period-three and period-six speeds are $\sqrt{2/3}$. The grid size belongs with this list. The general census in the manuscript and the finite Lean census have different scopes.

**Handoff.** Paper II receives the unitary frame, its translation convention, the dispersion and the definition of return. No encounter model enters these results.

**Sources.** Preserve the mathematical text of [1: offset family](../archive/2026-12-15f/papers/1/offset_walk.tex) and [2: returning modes](../archive/2026-12-15f/papers/2/returning_modes.tex), including their [speed checks](../archive/2026-12-15f/papers/1/checks/) and [census scripts](../archive/2026-12-15f/papers/2/checks/). Reconcile notation and duplicate introductions only. Formal spine: [OffsetWalk](../lean/CIRISHolon/OffsetWalk.lean), [CubeWalk](../lean/CIRISHolon/CubeWalk.lean), [Periods](../lean/CIRISHolon/Periods.lean), [StraightLine](../lean/CIRISHolon/StraightLine.lean).
