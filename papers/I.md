# I. Rigidity and exact recurrence in three-dimensional quantum walks

[Part I · Exact microscopic structure](README.md) · [Next: the beat](II.md)

**Question.** Can we move a little of one step to another place in the frame without changing the speed limit? Which waves return exactly on a finite grid?

## Argument

One frame consists of five conditional translations in palindromic order. In the frame convention of the original papers, the two-component matrix is $U(k)=ABCBA$, and its eigenphases satisfy

$$\cos\omega=\cos k_1\cos k_2\cos k_3.$$

Lean proves this half-trace for each of the three frames (`StraightLine.wave_frame_re`) and the whole matrix of the first (`CubeWalk.frame_fourteen_matrix`).

The simplest way to see the speed bound is to differentiate away from the band crossings. Write $a_i=\cos^2 k_i$. The squared speed is the sum of $(1-a_i)a_j a_k$ over cyclic indices, divided by $1-a_1a_2a_3$. The numerator counts exactly one failure in three independent Bernoulli trials of success probabilities $a_i$; the denominator counts at least one. Their ratio cannot exceed one. Along an axis the bound is attained (`StraightLine.vel_axis_sq`). Treat the singular points by the band analysis. The support bound is proved separately in real space: for every spin rule, after $n$ frames a site depends only on sites within $n$ cells of it along every axis, and the mover is carried exactly one cell in one frame (`StraightLine.Step1`, link 1 of the short chain).

## Which split keeps the bound?

**DISC-01 · Offset rigidity.** Split the two inner rotations into lengths $1/2+d$ and $1/2-d$.
For $c_j=\cos k_j$ and $s_j=\sin k_j$, multiplying the Pauli factors gives

$$F_d=\tfrac12\operatorname{tr} U_d=c_1c_2c_3-s_1s_3\sin(2dk_2).$$

Lean derives this family from the frame (`Paid4.inner_offset_trace`), and OFFSET-1, staked before its code, finds it exact on all 32,768 modes of the 32-grid at $d=1/8,1/4,3/8,1/2,-1/4$.

In contrast, displacing the outer split by $\eta$ conjugates the whole product by
$\exp(-i\eta k_1\sigma_1)$ and changes no eigenphase (`Paid4.outer_offset_conjugate`); OFFSET-1 finds the conjugation exact on all 32,768 modes at $\eta=1/8,1/4,1/2$. For the inner split, expansion at zero gives

$$|\nabla\omega_d|^2=\frac{|\nabla F_d|^2}{1-F_d^2}=1+\frac{8d k_1 k_2 k_3}{|k|^2}+O(|k|^2).$$

Choose a ray with $d k_1 k_2 k_3>0$. The positive term is linear in distance and dominates
the quadratic remainder near zero. Thus every nonzero inner displacement violates the unit
bound. At $d=1/2$ the added term is the first-order term with which Mlodinow and Brun find that the one-pass walk's speed depends on direction (Phys. Rev. D 112, 074513 (2025), eqs. 43-54); the palindrome removes it. At zero offset, equality at a regular point requires at least two $a_i=1$: only then
is the probability of two failures zero. The walk at $d=0$, its band and the unit bound are [Cedzich, Joye, Werner and Werner's](https://doi.org/10.1007/s00023-025-01598-4) (§5.4, eqs. 5.15-5.17), and so is the one-pass walk's three-cylinder region at $d=1/2$ (eqs. 5.12-5.14, Fig. 5); the one-pass walk itself appears earlier in Bialynicki-Birula, Chandrashekar, and Mlodinow and Brun. Ours are that the palindromic order builds this walk, the equality set at $d=0$, and the family that joins the two walks.
For rational $2d=a/b$ in lowest terms use period $2\pi b$ in $k_2$; for irrational $d$ the result
concerns a matrix family on real momenta. Lean proves the unit bound at $d=0$ (`OffsetWalk.speed_bound`, link 5 of the short chain), as the gradient of the frame's own phase (`StraightLine.walk_speed_le_one`, `vel_is_slope`, `wave_frame_re`), its equality set (`speed_eq_one_iff`), and the sharp bound $|v|^2\le 3/2$ at $d=1/2$, reached at $(\pi/4)^3$ (`three_cylinders`, `three_cylinders_sharp`). The all-offset argument is analytic.

## Which waves return?

**DISC-02 · Periods on every grid.** For $d=0$ and $k_j=2\pi n_j/L$, return means the eigenphase
is a root of unity, and its order is the first positive return time. Lean proves this at every momentum, so on every grid: a mode first returns after $P$ frames exactly when $\cos k_1\cos k_2\cos k_3=\cos(2\pi a/P)$ for some $a$ prime to $P$ with $2a\le P$ (`Periods.phase_period_iff`).
Every divisor of $L$ occurs. The only extra periods are 3 and 6 when $8\mid L$.
They occur at $(\pi/4,\pi/4,\pi)$ and $(\pi/4,\pi/4,0)$ respectively, even if $3\nmid L$; Lean proves period 3 at $(\pi/4,3\pi/4,0)$, which has the same cosine product, and period 6 at $(\pi/4,\pi/4,0)$ (`StraightLine.period_three`, `period_six`).

The periods 1, 2, 3, 4 and 6 are the orders the crystallographic restriction allows. The arithmetic step is to show that outside them two momenta must lie
in $\{0,\pi\}$; see [the valuation argument and the referee's axis proof](../archive/2026-12-15f/papers/2/returning_modes.tex#L148). Cohn applies the 2-adic valuation to products of cosines (Electron. J. Combin. 6, R14 (1999)), and a MathOverflow answer (question 458827) applies it to a product of two cosines equal to a third. The equation $c_1c_2c_3=\pm\tfrac12$ is the subject of Myerson's tables of rational products of sines of rational angles (Aequationes Math. 45, 70 (1993)).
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
2. State the one-cell support bound along each axis (`StraightLine.Step1`, link 1) and the Euclidean group-speed bound (`OffsetWalk.speed_bound`, link 5) as two distinct proved statements. Use the inner offset family to show why the symmetric member is special. Keep the nonperiodic offset domain explicit.
3. On $k_j=2\pi n_j/L$, exact return is a root-of-unity question at every momentum (`Periods.phase_period_iff`). Carry over the cyclotomic argument and the exceptional periods from the original proof.
4. Count periods and speeds, including degeneracies and rest: where one cosine vanishes the speed is $|c_ac_b|$ along that axis, and where two vanish the wave is at rest (`StraightLine.period_four_speed`); the 368 rest modes at $L=32$ are read by MASS-PERIOD-1. Separate these single-frame results from the three-frame read, slowest speed $0.255122$ (PERIOD-SPEEDS-1), that motivates II.

## Decisive check

On the 32-grid, 6,208 of 32,768 modes return. Their periods are 1, 2, 3, 4, 6, 8, 16 and 32. The off-axis period-three and period-six speeds are $\sqrt{2/3}$: Lean proves it where two cosines squared are $1/2$ and the third cosine squared is one (`StraightLine.speed_three_six`), and PERIOD-SPEEDS-1 reads $0.816497$ on every such mode of the 32-grid. The grid size belongs with this list. The general census in the manuscript and the finite Lean census have different scopes.

**Handoff.** Paper II receives the unitary frame, its translation convention, the dispersion and the definition of return. No encounter model enters these results.

**Sources.** Preserve the mathematical text of [1: offset family](../archive/2026-12-15f/papers/1/offset_walk.tex) and [2: returning modes](../archive/2026-12-15f/papers/2/returning_modes.tex), including their [speed checks](../archive/2026-12-15f/papers/1/checks/) and [census scripts](../archive/2026-12-15f/papers/2/checks/). Reconcile notation and duplicate introductions only. Formal spine: [OffsetWalk](../lean/CIRISHolon/OffsetWalk.lean), [CubeWalk](../lean/CIRISHolon/CubeWalk.lean), [Periods](../lean/CIRISHolon/Periods.lean), [StraightLine](../lean/CIRISHolon/StraightLine.lean).
