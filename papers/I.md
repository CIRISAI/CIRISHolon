# I. Rigidity and exact recurrence in three-dimensional quantum walks

[Part I · Exact microscopic structure](README.md) · [Next: the beat](II.md)

**Question.** Can we move a little of one step to another place in the frame without changing the speed limit? Which waves return exactly on a finite grid?

*How to read.* Results are numbered by section. A mark follows each number: ✓ proved and checked in Lean 4, ◇ computed, ○ open with its test, △ proved on paper and not yet formal, ⚑ ruled by the research lead; a definition with no mark is not formalised. The body names no file and no formal declaration: Appendix F gives each checked result's declarations, module, status and axioms; Appendix C each computation's stake, freeze commit and results, and the archived sources; Appendix P the frozen stakes; Appendix D what each result uses. The appendices are generated at the commit their first line names.

## 1. The frame and its band

**Definition 1.1 (Frame).** One frame consists of five conditional translations in palindromic order. In the frame convention of the original papers, the two-component matrix is $U(k)=ABCBA$.
<!-- {#def:1.1} source: archive/2026-12-15f/papers/1/offset_walk.tex -->

**Theorem 1.2 (Band).** ✓ The eigenphases of every one of the three frames satisfy

$$\cos\omega=\cos k_1\cos k_2\cos k_3,$$

the half-trace of each frame's matrix, and the whole matrix of the first frame is known in closed form.
<!-- {#thm:1.2} lean: StraightLine.wave_frame_re, CubeWalk.frame_fourteen_matrix; uses: def:1.1 -->

Proof: formally verified (F.1).

**Theorem 1.3 (Speed bound).** ✓ Away from the band crossings the group speed is at most one, and along an axis the bound is attained.
<!-- {#thm:1.3} lean: OffsetWalk.speed_bound, StraightLine.walk_speed_le_one, StraightLine.vel_axis_sq; uses: thm:1.2 -->

*Proof.* The simplest way to see the speed bound is to differentiate away from the band crossings. Write $a_i=\cos^2 k_i$. The squared speed is the sum of $(1-a_i)a_j a_k$ over cyclic indices, divided by $1-a_1a_2a_3$. The numerator counts exactly one failure in three independent Bernoulli trials of success probabilities $a_i$; the denominator counts at least one. Their ratio cannot exceed one. Treat the singular points by the band analysis. ∎ Formally verified (F.2), as the gradient of the frame's own phase (Theorem 2.4).

**Theorem 1.4 (Support bound).** ✓ For every spin rule, after $n$ frames a site depends only on sites within $n$ cells of it along every axis, and the mover is carried exactly one cell in one frame. This is link 1 of the short chain: every frame obeys the one rule, that a pattern moves at most one cell a frame, and no smaller reach holds for every spin rule. The support bound is proved separately in real space, and it is a statement distinct from Theorem 1.3.
<!-- {#thm:1.4} lean: StraightLine.Step1, OneRule.OneRule, OneRule.frame_oneRule, OneRule.oneRule_sharp, OneRule.step1_iff_oneRule; uses: def:1.1 -->

Proof: formally verified (F.3).

## 2. Which split keeps the bound?

**Theorem 2.1 (The inner offset family).** ✓ Split the two inner rotations into lengths $1/2+d$ and $1/2-d$. For $c_j=\cos k_j$ and $s_j=\sin k_j$, multiplying the Pauli factors gives

$$F_d=\tfrac12\operatorname{tr} U_d=c_1c_2c_3-s_1s_3\sin(2dk_2),$$

derived from the frame.
<!-- {#thm:2.1} lean: Paid4.inner_offset_trace, OffsetRigidity.innerFrame_re; uses: def:1.1 -->

Proof: formally verified (F.4).

**Theorem 2.2 (The outer split is conjugacy).** ✓ Displacing the outer split by $\eta$ conjugates the whole product by $\exp(-i\eta k_1\sigma_1)$ and changes no eigenphase.
<!-- {#thm:2.2} lean: Paid4.outer_offset_conjugate, OffsetRigidity.outerFrame_conj, OffsetRigidity.outer_offset_conjugate; uses: def:1.1 -->

Proof: formally verified (F.5).

**Computation C.1 (OFFSET-1).** ◇ Staked before its code, OFFSET-1 finds the inner family exact on all 32,768 modes of the 32-grid at $d=1/8,1/4,3/8,1/2,-1/4$, and the outer conjugation exact on all 32,768 modes at $\eta=1/8,1/4,1/2$.
<!-- {#comp:C.1} run: conformance/omega/OFFSET1_RESULTS.md; uses: thm:2.1, thm:2.2 -->

**Theorem 2.3 (DISC-01 · Offset rigidity).** ✓ With the squared speed $|\nabla\omega_d|^2=|\nabla F_d|^2/(1-F_d^2)$, every nonzero inner displacement violates the unit bound: for every real $d\ne0$ there is a real momentum with $F_d^2<1$ at which the squared group speed exceeds one.
<!-- {#thm:2.3} lean: OffsetRigidity.inner_offset_rigidity, OffsetRigidity.innerFrame_re; uses: thm:2.1, thm:1.3; source: archive/2026-12-15f/papers/1/offset_walk.tex -->

Proof: formally verified (F.6), at an explicit momentum. The paper's argument is the expansion at zero,

$$|\nabla\omega_d|^2=1+\frac{8d k_1 k_2 k_3}{|k|^2}+O(|k|^2):$$

choose a ray with $d k_1 k_2 k_3>0$; the positive term is linear in distance and dominates the quadratic remainder near zero. The expansion itself is the paper's, not stated formally. For rational $2d=a/b$ in lowest terms use period $2\pi b$ in $k_2$; for irrational $d$ the result concerns a matrix family on real momenta.

At $d=1/2$ the added term is the first-order term with which Mlodinow and Brun find that the one-pass walk's speed depends on direction (Phys. Rev. D 112, 074513 (2025), eqs. 43-54); the palindrome removes it.

**Theorem 2.4 (The equality set and the one-pass bound).** ✓ At zero offset the unit bound holds as the gradient of the frame's own phase, and equality at a regular point requires at least two $a_i=1$: only then is the probability of two failures zero. At $d=1/2$ the sharp bound is $|v|^2\le 3/2$, reached at $(\pi/4)^3$.
<!-- {#thm:2.4} lean: OffsetWalk.speed_eq_one_iff, StraightLine.vel_is_slope, StraightLine.walk_speed_le_one, StraightLine.wave_frame_re, OffsetWalk.three_cylinders, OffsetWalk.three_cylinders_sharp; uses: thm:1.3, thm:2.1 -->

Proof: formally verified (F.7). The unit bound at $d=0$ is link 5 of the short chain; the violation at every $d\ne0$ is Theorem 2.3.

The walk at $d=0$, its band and the unit bound are [Cedzich, Joye, Werner and Werner's](https://doi.org/10.1007/s00023-025-01598-4) (§5.4, eqs. 5.15-5.17), and so is the one-pass walk's three-cylinder region at $d=1/2$ (eqs. 5.12-5.14, Fig. 5); the one-pass walk itself appears earlier in Bialynicki-Birula, Chandrashekar, and Mlodinow and Brun. Ours are that the palindromic order builds this walk, the equality set at $d=0$, and the family that joins the two walks.

## 3. Which waves return?

**Theorem 3.1 (Return is a root of unity).** ✓ For $d=0$ and $k_j=2\pi n_j/L$, return means the eigenphase is a root of unity, and its order is the first positive return time. At every momentum, so on every grid, a mode first returns after $P$ frames exactly when $\cos k_1\cos k_2\cos k_3=\cos(2\pi a/P)$ for some $a$ prime to $P$ with $2a\le P$.
<!-- {#thm:3.1} lean: Periods.phase_period_iff; uses: thm:1.2 -->

Proof: formally verified (F.8).

**Theorem 3.2 (DISC-02 · Periods on every grid).** ✓ Every divisor of $L$ occurs. The only extra periods are 3 and 6 when $8\mid L$. They occur at $(\pi/4,\pi/4,\pi)$ and $(\pi/4,\pi/4,0)$ respectively, even if $3\nmid L$. A mode returns exactly when one momentum is a quarter turn, or two momenta are $0$ or $\pi$, or one is $0$ or $\pi$ and the other two are odd multiples of $\pi/4$.
<!-- {#thm:3.2} lean: PeriodsEveryL.period_set, PeriodsEveryL.exclusion, PeriodsEveryL.returns_iff, PeriodsEveryL.on_axis_of_period; uses: thm:3.1; source: archive/2026-12-15f/papers/2/returning_modes.tex -->

Proof: formally verified (F.9).

The proof is a count at the prime 2. Write each cosine as $c=(\rho+\rho^{-1})/2$ with $\rho$ an $L$-th root of unity. Among the algebraic integers $(\rho+\rho^{-1})^6$ divides $2^e$ times an odd number, with $e=6$ when $c=\pm1$, $e=3$ when $c=\pm1/\sqrt2$ and $e\le2$ at every other nonzero cosine. A return makes $8c_1c_2c_3$ four times an algebraic integer, so the three exponents add to at least 12. Two cases are left. Two momenta lie in $\{0,\pi\}$: the frame turns as a mode of the grid, and its period divides $L$. Or one momentum lies in $\{0,\pi\}$ and two are odd multiples of $\pi/4$: then $8\mid L$ and the period is 3 or 6. A vanishing cosine gives period 4, with $4\mid L$. The periods 1, 2, 3, 4 and 6 are the orders the crystallographic restriction allows. The valuation argument and the referee's axis proof are the archived paper 2's. Cohn applies the 2-adic valuation to products of cosines (Electron. J. Combin. 6, R14 (1999)), and a MathOverflow answer (question 458827) applies it to a product of two cosines equal to a third. The equation $c_1c_2c_3=\pm\tfrac12$ is the subject of Myerson's tables of rational products of sines of rational angles (Aequationes Math. 45, 70 (1993)).

**Proposition 3.3 (The periods that occur on every grid).** ✓ On every $L$-grid every divisor of $L$ is the first return time of a mode (the axis mode $n=(L/r,0,0)$), and when $8\mid L$ periods 3 and 6 occur at $(\pi/4,\pi/4,\pi)$ and $(\pi/4,\pi/4,0)$, whether or not $3\mid L$; period 3 also holds at $(\pi/4,3\pi/4,0)$, which has the same cosine product. On every grid the cyclotomic step holds: if three cosines of the $L$-grid multiply to $\cos(2\pi a/P)$ with $a$ prime to $P$, then every $b$ prime to $LP$ with $b\equiv1 \pmod L$ has $b\equiv\pm1\pmod P$. On the 32-grid, and on every grid $L=2^m$, the first return times are exactly the divisors of $L$ together with 3 and 6 when $8\mid L$, by the cyclotomic step and a check by value. That nothing else occurs on a general grid is Theorem 3.2.
<!-- {#prop:3.3} lean: PeriodsAllL.divisor_occurs, PeriodsAllL.three_six_occur, PeriodsAllL.period_set_32, PeriodsExclusion.galois, PeriodsExclusion.exclusion_two_pow, PeriodsExclusion.period_set_two_pow, StraightLine.period_three, StraightLine.period_six; uses: thm:3.1 -->

Proof: formally verified (F.10).

**Theorem 3.4 (DISC-02 · Multiplicities).** ✓ Counting primitive residues on the remaining axis gives the following multiplicities, where $\varphi$ is Euler's totient.
<!-- {#thm:3.4} lean: PeriodsCount.table_every_L, PeriodsCount.returning_odd, PeriodsCount.returning_even, PeriodsCount.dyadic_census, PeriodsCount.dyadic_never, PeriodsCount.rest_count; uses: thm:3.2; source: archive/2026-12-15f/papers/2/returning_modes.tex -->

Proof: formally verified (F.11).

| Grid | First return | Number of modes |
|---|---|---:|
| Odd | 1; other divisors $r$ | 1; $3\varphi(r)$ respectively, total $3L-2$ |
| Even | 1 and 2 | 4 each |
| Even | 4 when $4\mid L$ | $L^3-(L-2)^3$ |
| Even | Other divisors $r$ | $12\varphi(r)$ |
| Multiple of 8 | Extra modes at 3 and 6, whether or not already divisors | Add 48 each |

Thus the grid itself changes the list. At $L=15$ it is 1, 3, 5, 15. This is an analytic classification; at $L=32$ the table equals the census for every $r$ (Theorem 4.1).

## 4. Decisive check

**Theorem 4.1 (The census at $L=32$).** ✓ On the 32-grid, 6,208 of 32,768 modes return. Their periods are 1, 2, 3, 4, 6, 8, 16 and 32. At $L=32$ the multiplicity table of Theorem 3.4 equals the census for every $r$. The grid size belongs with this list: the general census of section 3 and this finite census have different scopes.
<!-- {#thm:4.1} lean: Periods.periods_32, PeriodsAllL.table_32; uses: thm:3.1, thm:3.4 -->

Proof: formally verified (F.12).

**Theorem 4.2 (Speeds of periods three and six).** ✓ The off-axis period-three and period-six speeds are $\sqrt{2/3}$: where two cosines squared are $1/2$ and the third cosine squared is one, the speed is $\sqrt{2/3}$.
<!-- {#thm:4.2} lean: StraightLine.speed_three_six; uses: prop:3.3, thm:1.3 -->

Proof: formally verified (F.13).

**Computation C.2 (PERIOD-SPEEDS-1).** ◇ PERIOD-SPEEDS-1 reads $0.816497$ on every off-axis period-three and period-six mode of the 32-grid. Its three-frame read gives the slowest speed $0.255122$, which motivates II.
<!-- {#comp:C.2} run: conformance/omega/PERIOD_SPEEDS1_RESULTS.md; uses: thm:4.2 -->

**Proposition 4.3 (Degeneracies and rest).** ✓ Where one cosine vanishes the speed is $|c_ac_b|$ along that axis, and where two vanish the wave is at rest. Where the phase has a slope, a wave is at rest only there.
<!-- {#prop:4.3} lean: StraightLine.period_four_speed, PeriodsEveryL.rest_iff; uses: thm:1.3 -->

Proof: formally verified (F.14).

**Computation C.3 (MASS-PERIOD-1).** ◇ The 368 rest modes at $L=32$ are read by MASS-PERIOD-1.
<!-- {#comp:C.3} run: conformance/omega/MASS_PERIOD1_RESULTS.md; uses: prop:4.3 -->

## Manuscript order

1. Define the cell, frame, momentum domain and the two shift units. Give the fixed spin rotation and axis relabelling relating the walk to Cedzich, Joye, Werner and Werner. Credit Strang splitting and the palindromic construction of Fillion-Gourdeau, MacLean and Laflamme.
2. State the one-cell support bound along each axis (Theorem 1.4, link 1) and the Euclidean group-speed bound (Theorems 1.3 and 2.4, link 5) as two distinct proved statements. Use the inner offset family to show why the symmetric member is special (Theorems 2.1 and 2.3). Keep the nonperiodic offset domain explicit.
3. On $k_j=2\pi n_j/L$, exact return is a root-of-unity question at every momentum (Theorem 3.1). Carry over the count at the prime 2 and the exceptional periods from the original proof (Theorems 3.2 and 3.4).
4. Count periods and speeds, including degeneracies and rest (Proposition 4.3, Computation C.3). Separate these single-frame results from the three-frame read (Computation C.2) that motivates II.

**Handoff.** Paper II receives the unitary frame, its translation convention, the dispersion and the definition of return. No encounter model enters these results.

**Sources.** Preserve the mathematical text of the archived papers 1 (the offset family) and 2 (the returning modes), including their speed checks and census scripts; reconcile notation and duplicate introductions only. The archived files are listed with their digests in Appendix C.

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `001d459fcadb`, the archived snapshot this paper cites. They are pasted unedited.*

Each row is a result of the body checked in Lean 4. Status is read from the tree: proved means the declaration stands with no `sorry` in its code and its module is in the root import list that CI builds. Axioms are those the audit `lean/Audit/AxiomAudit.lean` pins by name, those a printed table records, or the audit's namespace sweep (CIRISHolon), which fails the build on any axiom outside `propext`, `Classical.choice` and `Quot.sound`.

| | result | statement | Lean declaration | module | status | axioms |
|---|---|---|---|---|---|---|
| F.1 | Theorem 1.2 | Band | `StraightLine.wave_frame_re` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `CubeWalk.frame_fourteen_matrix` | `CIRISHolon.CubeWalk` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.2 | Theorem 1.3 | Speed bound | `OffsetWalk.speed_bound` | `CIRISHolon.OffsetWalk` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `StraightLine.walk_speed_le_one` | `CIRISHolon.StraightLine` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `StraightLine.vel_axis_sq` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.3 | Theorem 1.4 | Support bound | `StraightLine.Step1` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OneRule.OneRule` | `CIRISHolon.OneRule` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OneRule.frame_oneRule` | `CIRISHolon.OneRule` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `OneRule.oneRule_sharp` | `CIRISHolon.OneRule` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OneRule.step1_iff_oneRule` | `CIRISHolon.OneRule` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.4 | Theorem 2.1 | The inner offset family | `Paid4.inner_offset_trace` | `CIRISHolon.Paid4` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OffsetRigidity.innerFrame_re` | `CIRISHolon.OffsetRigidity` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.5 | Theorem 2.2 | The outer split is conjugacy | `Paid4.outer_offset_conjugate` | `CIRISHolon.Paid4` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OffsetRigidity.outerFrame_conj` | `CIRISHolon.OffsetRigidity` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `OffsetRigidity.outer_offset_conjugate` | `CIRISHolon.OffsetRigidity` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.6 | Theorem 2.3 | DISC-01 · Offset rigidity | `OffsetRigidity.inner_offset_rigidity` | `CIRISHolon.OffsetRigidity` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `OffsetRigidity.innerFrame_re` | `CIRISHolon.OffsetRigidity` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.7 | Theorem 2.4 | The equality set and the one-pass bound | `OffsetWalk.speed_eq_one_iff` | `CIRISHolon.OffsetWalk` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `StraightLine.vel_is_slope` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.walk_speed_le_one` | `CIRISHolon.StraightLine` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
|  |  |  | `StraightLine.wave_frame_re` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OffsetWalk.three_cylinders` | `CIRISHolon.OffsetWalk` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OffsetWalk.three_cylinders_sharp` | `CIRISHolon.OffsetWalk` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.8 | Theorem 3.1 | Return is a root of unity | `Periods.phase_period_iff` | `CIRISHolon.Periods` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.9 | Proposition 3.3 | The periods that occur on every grid | `PeriodsAllL.divisor_occurs` | `CIRISHolon.PeriodsAllL` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `PeriodsAllL.three_six_occur` | `CIRISHolon.PeriodsAllL` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `PeriodsAllL.period_set_32` | `CIRISHolon.PeriodsAllL` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `PeriodsExclusion.galois` | `CIRISHolon.PeriodsExclusion` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `PeriodsExclusion.exclusion_two_pow` | `CIRISHolon.PeriodsExclusion` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `PeriodsExclusion.period_set_two_pow` | `CIRISHolon.PeriodsExclusion` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `StraightLine.period_three` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StraightLine.period_six` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.10 | Theorem 4.1 | The census at $L=32$ | `Periods.periods_32` | `CIRISHolon.Periods` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `PeriodsAllL.table_32` | `CIRISHolon.PeriodsAllL` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.11 | Theorem 4.2 | Speeds of periods three and six | `StraightLine.speed_three_six` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.12 | Proposition 4.3 | Degeneracies and rest | `StraightLine.period_four_speed` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

12 results, 36 declarations; 12 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the registration it was run under (Appendix P), the commit at which the registration was frozen, and the results file with its SHA-256 (first 12 hex digits). Every row is reproduced from the repository at the archived snapshot (commit `001d459fcadb`): the results file names its instrument, its inputs and its logs, and the commands below are the ones the results files name, with their paths as the results file writes them (from its own directory, or from the place it names).

| result | registration | frozen at | results (sha-256) |
|---|---|---|---|
| Computation C.1 (OFFSET-1) | `conformance/omega/OFFSET1_STAKE.md` | `9093b91b` | `conformance/omega/OFFSET1_RESULTS.md` (`e784e467a10e`) |
| Computation C.2 (PERIOD-SPEEDS-1) | `conformance/omega/PERIOD_SPEEDS1_STAKE.md` | none recorded | `conformance/omega/PERIOD_SPEEDS1_RESULTS.md` (`69b75d9a89cb`) |
| Computation C.3 (MASS-PERIOD-1) | `conformance/omega/MASS_PERIOD1_STAKE.md` | `8c58099c` | `conformance/omega/MASS_PERIOD1_RESULTS.md` (`4828be49b9dd`) |

Commands the results files name:

- Computation C.2, `conformance/omega/PERIOD_SPEEDS1_RESULTS.md`: `(from engine/) cargo run --release -p holon-closure --example period_speeds1`
- Computation C.3, `conformance/omega/MASS_PERIOD1_RESULTS.md`: `(from engine/) cargo run --release -p holon-closure --example mass_period1`

Records the results are read from that are neither a run nor a registration, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Definition 1.1 (Frame) | `archive/2026-12-15f/papers/1/offset_walk.tex` (`88f0e5f1fba1`) |
| Theorem 2.3 (DISC-01 · Offset rigidity) | `archive/2026-12-15f/papers/1/offset_walk.tex` (`88f0e5f1fba1`) |
| Theorem 3.2 (DISC-02 · Periods on every grid) | `archive/2026-12-15f/papers/2/returning_modes.tex` (`1ab6a2844ad1`) |
| Theorem 3.4 (DISC-02 · Multiplicities) | `archive/2026-12-15f/papers/2/returning_modes.tex` (`1ab6a2844ad1`) |

## Appendix P. Preregistration

Each registration the paper cites, with the date and commit at which it was frozen, and whether a results file reads it. A registration is a file written and committed alone, then frozen, before its run or its measurement. A sealed registration is listed by its question only; it is not opened.

| registration | question | frozen | commit | read |
|---|---|---|---|---|
| `conformance/omega/MASS_PERIOD1_STAKE.md` | MASS-PERIOD-1 stake: the patterns that return, the ones that jump, and the ones a read leaves alone | 2026-12-02 | `8c58099c` | read (`MASS_PERIOD1_RESULTS.md`) |
| `conformance/omega/OFFSET1_STAKE.md` | OFFSET-1 stake: the palindrome with an offset | 2026-12-04 | `9093b91b` | read (`OFFSET1_RESULTS.md`) |
| `conformance/omega/PERIOD_SPEEDS1_STAKE.md` | PERIOD-SPEEDS-1 stake: how fast the returning patterns move, period by period | not registered as frozen | none recorded | read (`PERIOD_SPEEDS1_RESULTS.md`) |

3 registrations: 2 frozen, 3 read, 0 frozen and unread, 0 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its registration's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

| result | uses |
|---|---|
| Definition 1.1 (Frame) | none |
| Theorem 1.2 (Band) | Definition 1.1 (stated) |
| Theorem 1.3 (Speed bound) | Theorem 1.2 (stated) |
| Theorem 1.4 (Support bound) | Definition 1.1 (stated) |
| Theorem 2.1 (The inner offset family) | Definition 1.1 (stated) |
| Theorem 2.2 (The outer split is conjugacy) | Definition 1.1 (stated); Theorem 2.3 (Lean) |
| Computation C.1 (OFFSET-1) | Theorem 2.1 (stated); Theorem 2.2 (stated) |
| Theorem 2.3 (DISC-01 · Offset rigidity) | Theorem 2.1 (stated); Theorem 1.3 (stated) |
| Theorem 2.4 (The equality set and the one-pass bound) | Theorem 1.3 (stated, Lean); Theorem 2.1 (stated) |
| Theorem 3.1 (Return is a root of unity) | Theorem 1.2 (stated) |
| Theorem 3.2 (DISC-02 · Periods on every grid) | Theorem 3.1 (stated) |
| Proposition 3.3 (The periods that occur on every grid) | Theorem 3.1 (stated, Lean); Theorem 4.1 (Lean) |
| Theorem 3.4 (DISC-02 · Multiplicities) | Theorem 3.2 (stated) |
| Theorem 4.1 (The census at $L=32$) | Theorem 3.1 (stated); Theorem 3.4 (stated) |
| Theorem 4.2 (Speeds of periods three and six) | Proposition 3.3 (stated); Theorem 1.3 (stated) |
| Computation C.2 (PERIOD-SPEEDS-1) | Theorem 4.2 (stated) |
| Proposition 4.3 (Degeneracies and rest) | Theorem 1.3 (stated) |
| Computation C.3 (MASS-PERIOD-1) | Proposition 4.3 (stated) |
