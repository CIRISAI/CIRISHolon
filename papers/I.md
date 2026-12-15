# I. Rigidity and exact recurrence in three-dimensional quantum walks

[Part I · Exact microscopic structure](README.md) · [Next: the beat](II.md)

**Question.** Can we move a little of one step to another place in the frame without changing the speed limit? Which waves return exactly on a finite grid?

## Argument

One frame consists of five conditional translations in palindromic order. In the frame convention of the original papers, the two-component matrix is $U(k)=ABCBA$ and its eigenphases satisfy

$$\cos\omega=\cos k_1\cos k_2\cos k_3.$$

The simplest way to see the speed bound is to differentiate away from the band crossings. Write $a_i=\cos^2 k_i$. The squared speed is the sum of $(1-a_i)a_j a_k$ over cyclic indices, divided by $1-a_1a_2a_3$. The numerator counts exactly one failure in three independent Bernoulli trials of success probabilities $a_i$; the denominator counts at least one. Their ratio cannot exceed one. Along an axis the bound is attained. Treat the singular points by the band analysis, and prove the support bound separately in real space.

## Which split keeps the bound?

**DISC-01 · Offset rigidity.** Split the two inner rotations into lengths $1/2+d$ and $1/2-d$.
For $c_j=\cos k_j$ and $s_j=\sin k_j$, multiplying the Pauli factors gives

$$F_d=\tfrac12\operatorname{tr} U_d=c_1c_2c_3-s_1s_3\sin(2dk_2).$$

In contrast, displacing the outer split by $\eta$ conjugates the whole product by
$\exp(-i\eta k_1\sigma_1)$. It changes no eigenphase. For the inner split, expansion at zero gives

$$|\nabla\omega_d|^2=\frac{|\nabla F_d|^2}{1-F_d^2}=1+\frac{8d k_1 k_2 k_3}{|k|^2}+O(|k|^2).$$

Choose a ray with $d k_1 k_2 k_3>0$. The positive term is linear in distance and dominates
the quadratic remainder near zero. Thus every nonzero inner displacement violates the unit
bound. At zero offset, equality at a regular point requires at least two $a_i=1$: only then
is the probability of two failures zero. The endpoint bound is due to [Cedzich et al., §5.4](https://doi.org/10.1007/s00023-025-01598-4).
For rational $2d=a/b$ in lowest terms use period $2\pi b$ in $k_2$; for irrational $d$ the result
concerns a matrix family on real momenta. Lean covers the symmetric equality set and the sharp
one-pass bound. The all-offset argument is analytic.

## Which waves return?

**DISC-02 · Periods on every grid.** For $d=0$ and $k_j=2\pi n_j/L$, return means the eigenphase
is a root of unity after exponentiation. Its order is the first positive return time.
Every divisor of $L$ occurs. The only extra periods are 3 and 6 when $8\mid L$.
They occur at $(\pi/4,\pi/4,\pi)$ and $(\pi/4,\pi/4,0)$ respectively, even if $3\nmid L$.

The arithmetic step is to show that outside periods 1, 2, 3, 4 and 6, two momenta must lie
in $\{0,\pi\}$. See [the valuation argument and the referee's axis proof](../archive/2026-12-15f/papers/2/returning_modes.tex#L148).
Counting primitive residues on the remaining axis gives the following multiplicities, where
$\varphi$ is Euler's totient.

| Grid | First return | Number of modes |
|---|---|---:|
| Odd | 1; other divisors $r$ | 1; $3\varphi(r)$ respectively, total $3L-2$ |
| Even | 1 and 2 | 4 each |
| Even | 4 when $4\mid L$ | $L^3-(L-2)^3$ |
| Even | Other divisors $r$ | $12\varphi(r)$ |
| Multiple of 8 | Extra modes at 3 and 6, whether or not already divisors | Add 48 each |

Thus the grid itself changes the list. At $L=15$ it is 1, 3, 5, 15. This is an analytic
classification; the finite Lean calculation below checks a particular census independently.

## Manuscript order

1. Define the cell, frame, momentum domain and the two shift units. Give the fixed spin rotation and axis relabelling relating the walk to Cedzich, Joye, Werner and Werner. Credit Strang splitting and the palindromic construction of Fillion-Gourdeau, MacLean and Laflamme.
2. Prove the one-cell support bound and distinguish it from the Euclidean group-speed calculation. Use the inner offset family to show why the symmetric member is special. Keep the nonperiodic offset domain explicit.
3. On $k_j=2\pi n_j/L$, reduce exact return to a root-of-unity question. Carry over the cyclotomic argument and the exceptional periods from the original proof.
4. Count periods and speeds, including degeneracies and rest. Separate single-frame proofs from the computed three-frame comparison that motivates II.

## Decisive check

On the 32-grid, 6,208 of 32,768 modes return. Their periods are 1, 2, 3, 4, 6, 8, 16 and 32. The off-axis period-three and period-six speeds are $\sqrt{2/3}$. The grid size belongs with this list. The general census in the manuscript and the finite Lean census have different scopes.

**Handoff.** Paper II receives the unitary frame, its translation convention, the dispersion and the definition of return. No encounter model enters these results.

**Sources.** Preserve the mathematical text of [1: offset family](../archive/2026-12-15f/papers/1/offset_walk.tex) and [2: returning modes](../archive/2026-12-15f/papers/2/returning_modes.tex), including their [speed checks](../archive/2026-12-15f/papers/1/checks/) and [census scripts](../archive/2026-12-15f/papers/2/checks/). Reconcile notation and duplicate introductions only. Formal spine: [OffsetWalk](../lean/CIRISHolon/OffsetWalk.lean), [CubeWalk](../lean/CIRISHolon/CubeWalk.lean), [Periods](../lean/CIRISHolon/Periods.lean), [StraightLine](../lean/CIRISHolon/StraightLine.lean).
