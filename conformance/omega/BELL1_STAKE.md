# BELL-1 stake: how non-local is the walk, in correlation and in reach?

FROZEN 2026-12-04, before any instrument exists and before any run. This is V2: V1 plus one adversarial review, every blocking finding and every fix applied in one pass (section 14 lists each change and why). Written without running any program. Every value marked (arith) is the author's hand arithmetic on a stated formula or on the walk's recurrence; the instrument re-derives each and a gate compares the run with the formula evaluated in `f64`, never with a rounded literal. A (arith) value is a Part A check, not a prediction. Part C holds the blind predictions.

**Kept at the freeze, against the review's off-coin readings.** The blind bets stand as first written: PC-1's window keeps its lower edge 0.30; PC-3's branch CROSS-LOW and PC-4's SEP-HOLD are the author's bets although the reviewer's runs at other coins read CROSS-MID and no hold in nine rows of ten. No window was moved toward a reading the author has seen. The only windows that moved are PC-5 and PC-6(a), because their derivations were wrong in V1 (section 14).

**Scope.** A model computation on the engine's walk. It says nothing about any sample of material, and nothing about any laboratory Bell test. Arm C is a statement about the driven walk of DRIFT-1 and the slab of DRIFT-2 and inherits their scope.

**Disclosure of the review's contact with staked points.** The reviewer ran no walk at the staked coin `a = 0.9`. The reviewer touched: coins `a` in `{0.7, 1/sqrt 2, 0.8, 0.85, 0.95}` at frames up to 60; read strengths `h` in `{0.03, 0.07, 0.3, 1.5}`; both read axes on those off-coin walks; a 256-cell ring at `lambda = 0.04`, `t_b = 2`, zero transverse momentum; and at the staked point, formula evaluation only (no walk): `p_1(+1) = 0.68474255`, `Delta(t' = 1)`, `2 e^0.04`, the two `C` thresholds, `arctan(a/b)`, the Konno limit `0.3852`, the A7 correction factors at `beta_t = 0.15`. The reviewer also traced one integer site through the slab at the staked geometry (`W = 120`, `g_A = 16`, three in-beat orders): that trace is the content of A8. The reviewer's interpolation of `W(t)` to `a = 0.9` (about `0.29` to `0.30`) is an estimate of the blind number PC-1; the author has now seen it. The reviewer's off-coin runs also read the best far pair's `S_plane` and the separation dependence (about PC-3's branch and PC-4); the author has now seen those readings, and they are not at the staked coin.

## 1. The question

Two senses of non-locality are kept apart.

1. **Correlation.** Content held only jointly by two places, with no signal between them. A CHSH value above 2 names it.
2. **Reach.** A read or an operation at one place changes what is read at another place outside the cone. Signalling names it.

The stake asks which of the two the walk has, with numbers. The walk has a hard cone for every local operation (one cell per frame) and carries patterns held at one, two and three places.

- Arm A: the CHSH value `S` of a singlet **placed by hand** at one cell, after the walk has carried the two walkers apart, under the engine's reads. The singlet is put in by the source; the walk is `U (x) U` and can neither add to the correlation nor remove it from the whole state. Arm A tests transport and the read: how much of the input the click at two chosen cells leaves, and how much the banked read leaves.
- Arm B: whether a read at one place changes the statistics at another outside the cone (undriven walk), and by how much inside it.
- Arm C: the same under the DRIFT-1 drive, which has no cone, and across the DRIFT-2 doubled-hop slab, where signals cross at two cells per frame.
- Arm D: the third structure: what two places hold and what three hold together.

## 2. What the code allows (read before writing the definitions)

**Finding printed first.** In the held-pattern record (`HELD_READS1B_RESULTS.md`, `held_reads.rs`) a "place" is a place in the beat: one of the 15 sub-steps of the three-frame cycle, counted `p = 0..15`, at which a read of the carried spinor Bloch vector leaves a momentum mode alone (`free_along`, `sin_theta < 1e-9`). A "pattern" is one momentum mode `k` of the 32-lattice. The 36, 60 and 12 patterns held at one, two and three places are modes whose beat axis is parallel to the read axis at one, two or three sub-steps of the same beat. They are not objects at two or three cells. The two places of one pattern are two times in one cycle of one mode, not two parties at a spacelike separation. So the 60 cannot serve as two parties, and arm A(i) as briefed is not buildable on them. This stake's "place" in arms A to C is a cell of the position walk; the held record's "place" is a sub-step. The 108 enter this stake where they are what they are: arm D (their place sets) and arm C (the transverse momenta of the three packet patterns of DRIFT-1).

**What the engine can apply at one place.**

- On the position walk (`walk.rs`, coin then shift, `COIN_A = 0.9`, 601 cells, exact until the cone reaches the edge at frame 300): an on-site unitary on the two chirality amplitudes of a cell, and the density `[|r|^2, |l|^2]` at a cell (`Walk::density`). These give a spin read along any axis at a cell.
- The banked read operator `E(e, 0; n)` on a Bloch vector (`READ1_STAKE.md` section 2): `E = e I + (1 - e) n n^T`, Kraus `K0 = sqrt((1 + e)/2) I`, `K1 = sqrt((1 - e)/2) sigma_n`, self-adjoint, trace preserving, unital. The engine applies it to the spinor's own Bloch vector (R3, `held_reads.rs` `persists`). Applying it to a walker's chirality at a cell is this stake's convention, with R3 as precedent: the Kraus pair `K0' = Pi_notx + sqrt((1 + e)/2) Pi_x`, `K1' = sqrt((1 - e)/2) sigma_n Pi_x`, `Pi_x` the projector on the cell. It is trace preserving and block diagonal in position. For two reads on one axis `E(e_1; n) E(e_2; n) = E(e_1 e_2; n)` is an identity of the formula.
- The DRIFT line walker (`drift2/line.rs`, DRIFT-1's `Walker` is its referee): a chain of half-cells with two spin components, conditional hops in the `sigma_a` sector basis, on-site rotations for the transverse axes, the extra operator `X` of the drive, and the slab permutations (`drift2/slab.rs`).

**What the engine cannot apply.** A local mixing of "walker here" with "no walker here". The walk is a single-particle linear map; no operation at one cell changes the walker count or moves amplitude between particle-number sectors. The standard convention for a single excitation shared between two places needs a local reference mode with a fixed phase at each party, which is a second particle. So:

- **A(i)** is built as the single-walker arm with the reads the engine has. Its outcome is fixed by a theorem (A5): the ternary CHSH value is exactly 0 and the Clauser-Horne value is `-(p_A + p_B)`, never positive. It is staked as a control with teeth, not as a source of violation.
- **A(ii)** is the headline: two walkers prepared in a joint spin state by a local source at one site and walked apart for `t` frames. Each walker is one copy of the position walk. The two do not interact. This is the only arm that can show a violation.

Both are staked. The reference-mode form of A(i) is a two-walker-per-party arm and belongs to BELL-2.

## 3. Definitions

**The walk.** `walk.rs`: a cell holds `(r, l)`; one frame is the coin `C = [[a, b], [b, -a]]`, `a = 0.9`, `b = sqrt(1 - a^2) = 0.435890`, then the shift (`r` one cell right, `l` one cell left). `R = [[a, b], [0, 0]]` and `L = [[0, 0], [b, -a]]` are the two parts of one frame: the amplitude matrix at cell `x` after `t` frames, started at the origin with a spin vector, is `A_x^(t) s`, with `A_0^(0) = I` and `A_x^(t+1) = R A_(x-1)^(t) + L A_(x+1)^(t)`. `A_x^(t)` is a real 2x2 matrix, zero for `|x| > t`. Staked reads use frames `t <= 32`; frames up to 64 are used by G-NORM only.

**Source (A(ii)).** Both walkers at the origin at frame 0, spin state the singlet `(|r l> - |l r>)/sqrt 2`, state matrix `Psi = eps/sqrt 2`, `eps = [[0, 1], [-1, 0]]`. Walker 1 belongs to party A, walker 2 to party B. After `t` frames the amplitude with walker 1 at cell `x` and walker 2 at cell `y` is the spin state with matrix `M_xy = A_x eps A_y^T / sqrt 2`; its norm squared is `p_xy`. Other Bell states are printed as an unstaked table, not staked.

**Parties and cells.** Party A looks at cell `x`, party B at cell `y`, announced before the run, ordered (walker 1 is A's). Separation `d = |y - x|` in cells, even. At `t = 32` there are 33 cells; the unordered pairs at `d` number `33 - d/2` (32 at `d = 2`, 17 at `d = 32`), the ordered `2 (33 - d/2)` (64 and 34). `d = 0` is the same cell (reference, not a separation).

**Local read, setting `j` in {0, 1} of one party.** In order: (1) the click: the projector `Pi_x` on the party's cell; (2) the banked read `E(e; n0)` on the spin at that cell, `e = exp(-h)`, `h` the party's total read width (`h = 0` is no read); (3) a projective spin measurement along `m_j`, outcome `+1` or `-1`. If the walker is not at the cell the outcome is `0` (no click). The outcome is ternary. The click does not depend on `j`. The conditional test is legitimate for this reason: a local model with setting-independent clicks stays local on the both-click sub-ensemble.

**Read axes `n0`.** The banked two: `chi_axis = (sin 60 deg, 0, cos 60 deg)` and the diagonal `(1, 1, 1)/sqrt 3`, as axes of the chirality Bloch vector with `sigma_z = |r><r| - |l><l|`. Both are staked.

**CHSH.** `S = <A_0 B_0> + <A_0 B_1> + <A_1 B_0> - <A_1 B_1>`. Three values:

- `S_tern`: the sum over all runs, no click counted as `0`.
- `S_cond`: conditioned on both clicks. `S_tern = p_xy S_cond` exactly. `S_cond` is the headline, under the fair-sampling convention (both walkers found); `p_xy` and `S_tern` are printed beside it every time, and the best pair's `p` beside every maximum.
- `S_free`: the maximum of `S_cond` over all spin settings, no read: `2 sqrt(1 + C_xy^2)` (A3).

**Read strength ladder** (per party, total read width `h`, `e = exp(-h)`): `0` (control), `0.02` (banked, `HREAD`), `0.1`, `ln 2 / 4 = 0.173287`, `0.5`, `2 + 1/512 = 2.001953` (the banked schedule's total width at `T = 512`; exact by the identity above), and `infinity` (`e = 0`, the projective read of `sigma_n0` with the outcome discarded). Three setting families, each with its own ceiling:

- **F1, crossed:** settings in the plane perpendicular to `n0`. The read costs visibility. Ceiling for a maximally entangled pair: `2 sqrt 2 e^2`, above 2 only for `h < ln 2 / 4`.
- **F2, aligned:** the setting's own axis is the read axis, `n0 = m_j`. The read axis follows the setting; it is the same measurement made twice and costs nothing (A4c). Ceiling `2 sqrt 2` at every `h`.
- **F3, fixed axis, free settings:** both parties read along the fixed `n0`; the settings are any directions (the optimum has one setting along `n0` and one across it). Ceiling for a maximally entangled pair: `2 sqrt(1 + e^4)`, above 2 at every finite `h`.

`S_e` without a family label means F1. One-party-reads rows are also printed.

**Pair sets.** Frames `t` in `{3, 8, 16, 32}`; `t = 2, 3, 4` also exact (section 5). All announced pairs with `p_xy >= p_min = 1e-6`, and a second table restricted to `p_xy >= 1e-3`. Separation ladder `d` in `{0, 2, 4, 8, 16, 32}`. The table of the maximum over pairs at `d` and the `p`-weighted mean over pairs at `d` are printed for every `(t, d, n0, h, family)`. A maximum over announced pairs is a table, not a single Bell test.

**Statistic.** At a cell the statistic is the pair `[|r|^2, |l|^2]`; the cell total is their sum. Norms over cells use the cell total.

**Protocol B-IN (reach, undriven, origin read).** One walker (position walk), at the origin, spin `(1, 0)`. Party A is the origin. At frame `t_r = 0` party A applies `E(e; chi_axis)` to the walker's chirality, `e = exp(-0.02)`, or does not. Party B is every cell `x_B`, frame `t'` in `{1, 2, 4, 8, 16, 32}`. `Delta(x_B, t') = p_read - p_noread` (per cell, total density). Branch 1 of the read is `K1' psi = sqrt((1 - e)/2) sigma_n psi`, with `sigma_n psi = (n_3, n_1 + i n_2) = (0.5, 0.866025)`, real; branch 0 is `K0' psi`. So `Delta = ((1 - e)/2)(p_{sigma_n psi} - p_psi)`, `(1 - e)/2 = 0.0099006635`.

**Protocol B-OUT (reach, undriven, spread-first read).** The same walker. Party A reads at frame `t_r` in `{4, 8, 16}` at a cell `x_A` in `{0, 2}` (both occupied at those frames), or does not. Party B is every cell `x_B` at frame `t'` with `t' - t_r` in `{1, 2, 4, 8, 16}` and `t' <= 32`. The read's cone is the set `|x_B - x_A| <= t' - t_r`. Outside it the two runs are compared bit for bit, and the gate counts the cells outside the cone with `p_noread > 0`; zero such cells is red.

**Protocol B2 (two walkers).** Party A reads walker 1 at `x_A` at frame `t_r` in `{0, 4, 8, 16}`; party B's statistic is the reduced distribution of walker 2 (pair `[|r|^2, |l|^2]` per cell), `t' <= 32`.

**Protocol C (reach, driven).** The line walker with the drive of DRIFT-1 on **axis 3** (`a = 3`, the `z` axis of the spin; the `sigma_a` sectors are `sigma_3 = +1` (`P`) and `-1` (`Q`)): the multiplier `exp(-i beta lift(k_a))` after each sub-step on `a`, `beta = lambda z/2` cells for a sub-step of size `z` half-cells, real-space weights `w_n(beta) = sin(pi(beta - n))/(pi(beta - n))`; ring of 4096 half-cells; `lambda` in `{0.0125, 0.025, 0.05}`. Transverse half-cell momenta from two sources: zero (the closed form of A7) and the three packet patterns of DRIFT-1 (first non-edge pattern of period 3, of period 6, of the three-place class, as selected in `drift.rs`). One walker delta at cell 0, the spin the `P` state `|P>`. Party A reads at frame 0 with `E(e; chi_axis)`, `e = exp(-0.02)`; `n0 = chi_axis` has `n_3^2 = 0.25`. (For the diagonal `n_3^2 = 1/3`, for drive axis 1 it would be `0.75` and for axis 2 `0`: the closed forms change with the axis, so the axis is fixed here.) Party B is cell `x_B` at beat `t_b` in `{1, 2}`. The undriven cone after `t_b` beats is `3 t_b` cells (one cell per frame). The far cells are `x_B = 3 t_b + d`, `d` in `{2, 5, 10, 20}` cells, to the right, and their mirror to the left. **The far change at `d`** has two readings, both printed: the per-cell `Delta(3 t_b + d)`, and the cumulative `D(d) = sum_{n >= d} Delta(3 t_b + n)`. The same protocol on the undriven walker (`lambda = 0`) is the contrast: the weight at every far cell is exactly zero in both runs (A6), and the driven runs are not.

**Protocol C-slab.** The undriven line walker (`lambda = 0`) with the doubled-hop slab S2 (`slab.rs`, plain wall rule) of width `W = 120` cells, i.e. the half-cell interval `[0, 240)`; party A at half-cell `-32` (`g_A = 16` cells left of the entry wall), party B at half-cell `274` (`g_B = 17` cells beyond the exit wall at `240`), ring 4096 half-cells, drive axis 3, transverse momentum zero and, as a second row, the period-3 packet pattern's. Party B's statistic is the density at the half-cell `274` (both sectors, one half-cell). Party A reads at frame 0 as in protocol C. The front is 6 cells per beat inside the slab, 3 outside.

**Arm D carriers.** D1: the 16 words of FRAME-SIXTEEN-1 section S2 (five signs `w_1, w_2, s_1, s_2, s_3` of even parity), uniform. D2: for each of the 12 patterns held at three places `p_1 < p_2 < p_3`, the three-bit variable `(x_1, x_2, x_3)` with `x_j = sigma_j s`, where `sigma_j = sign(r(p_j) . n)`, `r(p_j)` the beat's Bloch axis at `p_j` (`beat_from`, `bloch_axis`), `n` the diagonal read axis, and `s = +-1` the eigenstate sign of a mode prepared in the maximally mixed state of the spinor, uniform. The held condition makes `r(p_j)` parallel or antiparallel to `n`, so each `x_j` is `s` times a fixed sign. This is three copies of one fair bit; it is the stake's carrier, not the held record's.

## 4. Part A: theorems (each gated numerically before any read; none is predicted)

**A1 (Tsirelson, for the operators used).** Let `A, A', B, B'` be operators of norm at most 1 acting on a state vector `psi` (the local reads and readouts of the walk: `E` followed by `sigma_m` has Heisenberg form `sigma_{m'}` with `|m'| <= 1`, and the click projector has norm 1). Then `|<A(B + B') + A'(B - B')>| <= 2 sqrt 2`.
*Proof.* `|<psi|A(B + B')|psi>| <= ||A^dagger psi|| ||(B + B')psi|| <= ||(B + B')psi||`, and the same with `A'` and `B - B'`. The sum is at most `||(B + B')psi|| + ||(B - B')psi|| <= sqrt 2 sqrt(||(B + B')psi||^2 + ||(B - B')psi||^2)`. The parallelogram law gives `||(B + B')psi||^2 + ||(B - B')psi||^2 = 2||B psi||^2 + 2||B' psi||^2 <= 4`. So the bound is `2 sqrt 2`. QED. For `S_tern` the state is the full two-walker state. For `S_cond` the both-click state is a normalised two-qubit state and the readouts are `sigma_{m'}`, `|m'| <= 1`, so the same proof applies to it. The proof uses no commutation; the two parties commute because they act on different walkers. Gate G-TSIR over every printed row.

**A2 (product states, `S <= 2`).** If the state is a product across the two parties, `<A_j B_k> = a_j b_k` with `|a_j|, |b_k| <= 1`, and `S = a_0(b_0 + b_1) + a_1(b_0 - b_1) <= |b_0 + b_1| + |b_0 - b_1| = 2 max(|b_0|, |b_1|) <= 2`. A mixture of products is a convex combination, so also `S <= 2`. QED. Gate G-CTRL-P.

**A3 (what the unitary walk does to `S` between source and read).**
(i) The walk is `U (x) U`, a local unitary on each party's whole space (position and spin). The maximum of `S` over all dichotomic observables of the two parties is invariant under local unitaries, so it is `2 sqrt 2` at every `t`: the singlet source is maximally entangled and stays so. The walk adds and removes no correlation in this sense.
(ii) The read of section 3 starts with the click, a local filter on the spin: given the walker is at `x`, the spin is `A_x s`, not a rotation of `s`. The state of the two spins given both clicks is `M_xy/sqrt(p_xy)`. For any 2x2 matrix `A`, `A eps A^T = det(A) eps` (direct expansion). With `A_y` invertible (`|y| < t`), `eps A_y^T = det(A_y) A_y^(-1) eps`, so `M_xy = det(A_y) K eps/sqrt 2` with the relative filter `K = A_x A_y^(-1)`. The concurrence of the pair state is `C_xy = 2|det K|/||K||_F^2 = 2 kappa_1 kappa_2/(kappa_1^2 + kappa_2^2)`, `kappa_1 >= kappa_2` the singular values of `K`; the probability is `p_xy = det(A_y)^2 ||K||_F^2/2`. For a cell at the cone edge (`|y| = t`) `A_y` has rank 1, `K` is undefined, and `M_xy` has rank at most 1: `C_xy = 0` by the `M` route.
(iii) The maximum over all spin settings of `S_cond` for a pure two-qubit state of concurrence `C` is `S_free = 2 sqrt(1 + C^2)` (Horodecki; the correlation tensor of a pure state has singular values `(1, C, C)`).
So the walk changes `S_cond` only through the filters `A_x`, and a separation changes it only through `K`. Gates G-DET, G-S.

**A4 (the banked read as a setting, and the visibility it leaves).** `E(e, 0; n)` is self-adjoint, so on observables `E^dagger(sigma_m) = e sigma_m + (1 - e)(m . n) sigma_n = sigma_{m'}` with `m' = e m_perp + m_par`. With both parties reading along `n0`, the effective correlation tensor is `D T D`, `D = e P_perp + n0 n0^T`, `T` the tensor of the both-click state.
(a) F1 (settings in the plane perpendicular to `n0`): `S_e = e^2 x 2 sqrt(s_1^2 + s_2^2)`, `s_1 >= s_2` the singular values of the 2x2 block `T_perp` of `T` in that plane. Hence `2 C e^2 <= S_e <= 2 e^2 sqrt(1 + C^2) <= 2 sqrt 2 e^2`. The upper bound holds when the block holds the two largest singular values `(1, C)`; when it holds `(C, C)` the value is `2 sqrt 2 C e^2`; the two parties' singular frames differ, and the block can hold as little as `(C, 0)`, giving `2 C e^2`, which is never above 2 for `C <= 1` and `e <= 1`. (A pair with `a = 0.95`, `t = 20`, cells `(10, 0)`, `chi_axis` has `C = 0.5671` and `S_plane = 1.1343 = 2.000 C` at an off-point coin: the lower bound is attained.)
(b) One party reads: `S_e = 2 sqrt(s_1^2 + s_2^2) e`.
(c) F2: with `n0 = m_j` the observable is unchanged, `E^dagger(sigma_m) = sigma_m`. The aligned read is free at every strength, including the projective `e = 0`.
(d) F3: `S_F3 = 2 sqrt(s_1^2 + s_2^2)` of `D T D` (top two singular values). For a maximally entangled pair (`T = -I`, `D T D = -diag(e^2, e^2, 1)`): `S_F3 = 2 sqrt(1 + e^4)`, above 2 for every `e > 0` and equal to 2 at the projective read.
The threshold `h < ln 2 / 4 = 0.173287` is F1's: it is where `2 sqrt 2 e^2 = 2`. Under F3 a banked read of any finite width leaves a violation. Gates G-VIS, G-ALIGN.

**A5 (a single walker held at two places shows no violation under any read the engine has).** Take one walker in any state and parties at disjoint cell sets using reads of section 3 (click, `E`, spin measurement). Every local operation is block diagonal in "walker here / not here", so the statistics of any two parties equal those of the position-dephased state: a mixture of "walker in A's cells, B empty", "walker in B's cells, A empty", "elsewhere". Hence the outcomes `a, b` are never both non-zero: `P(a != 0, b != 0) = 0`, `<A_j B_k> = 0` for every setting, `S_tern = 0`. The Clauser-Horne expression with `p(++|jk) = 0` is `-(p_A(+|0) + p_B(+|0)) <= 0`, the marginals being those of setting 0 of each party. For any labelling of no-click and any disjoint cell sets, the walker's position is a local hidden variable for all reads the engine has, so every Bell expression is within its local bound. No read the engine has mixes occupied with empty. QED. Gate G-SINGLE.

**A6 (the cone, hard, for every operation of the undriven walk).** `A_x^(t) = 0` exactly for `|x| > t`. Any on-site operation, the click and the read `E` included, leaves the support radius at `t` cells (DRIFT-2 A1: block-diagonal operators cannot enlarge a support; the shift moves by one cell). Consequently, for protocol B-OUT, with a read at `x_A` at frame `t_r` and a cell `x_B` with `|x_B - x_A| > t' - t_r`, the two runs read and no-read are computed from bit-identical operands at `x_B`, so `Delta(x_B, t') = 0` exactly: floating-point operations on identical operands give identical results. The statement has content only where `p_noread(x_B, t') > 0`, which is why the walker is spread first and the gate counts such cells. Gate G-B1ZERO.

**A6b (no signalling between the two walkers, at every separation and every time).** Party A's operation `E` acts on walker 1 only. The reduced distribution of walker 2 is `Tr_1 |Psi><Psi|`, and `sum_i Tr_1[(K_i (x) 1) rho (K_i^dagger (x) 1)] = Tr_1 rho` because `sum K_i^dagger K_i = 1`. So `Delta` for the far walker is `0` at every `x_A`, `x_B`, `t_r`, `t'`, inside or outside any cone. In floating point the equality holds to the rounding of a sum of `4(2t + 1)` squares, `4(2t + 1) x 8u = 2.3e-13` at `t = 32` (`u = 1.1e-16`); bar `3e-13`. Gate G-B2. The walker-2 marginal itself is the single walk's density from the maximally mixed spin (the partial trace of the singlet): gate G-REDUCED.

**A7 (the driven tail, zero transverse momentum, both sectors).** With `kh_b = kh_c = 0` every sub-step on `b`, `c` is the identity, the `P` and `Q` sectors of `sigma_3` never mix, and `P` is a rigid translation of `3` cells per beat to the right, `Q` of `3` cells to the left. The multipliers `exp(-i beta_s lift(k))` of one beat compose to `exp(-i 3 lambda lift(k))` exactly. After `t_b` beats the `P` amplitude at cell `3 t_b + n` is `w_n(beta_t)` with `beta_t = 3 lambda t_b`, so its weight is `sin^2(pi beta_t)/(pi^2 (n - beta_t)^2)`; the `Q` sector is the mirror, centred at `-(3 t_b + beta_t)`, with weight at cell `x` of `sin^2(pi beta_t)/(pi^2 (x + 3 t_b + beta_t)^2)`, so at the right-hand far cell `3 t_b + n` it is `sin^2(pi beta_t)/(pi^2 (6 t_b + n + beta_t)^2)`. The `P` weight at or beyond `n >= d` is `sin^2(pi beta_t)/pi^2 psi'(d - beta_t)` (`psi'` the trigamma function `sum_{j >= 0} 1/(x + j)^2`); on the far side the `Q` tail beyond `d` is `sin^2(pi beta_t)/pi^2 psi'(d + 6 t_b + beta_t)`. The one-sector tail tends to `sin^2(pi beta_t)/(pi^2 d)` as `d` grows (the hop's tail weight, `2 sin^2(pi beta)/(pi^2 m)` two-sided at distance `m`).
The read's branch 1 changes the sector content: `pi_P(sigma_n |P>) = n_3^2 = 0.25` for `chi_axis` and axis 3, so `pi_P` changes by `-0.75` and `pi_Q` by `+0.75`:

`Delta(+(3 t_b + n)) = -0.0074255 [ w_n(beta_t)^2 - sin^2(pi beta_t)/(pi^2 (6 t_b + n + beta_t)^2) ]`, and `Delta(-(3 t_b + n))` is the exact mirror with the opposite sign (`0.0074255 = 0.75 x 0.0099006635`).

The cumulative form is `D(d) = -0.0074255 sin^2(pi beta_t)/pi^2 [psi'(d - beta_t) - psi'(d + 6 t_b + beta_t)]` on the infinite row; on the ring the transforms of the two sector kernels. At large `d` the per-cell change falls as `(12 t_b + 2 beta_t)/d^3`, not `1/d^2`. The undriven walker has exactly zero at these cells. Gate G-TAIL.

**A8 (the slab's front, zero transverse momentum).** In the S2 slab the `P` sector moves `6` cells per beat; outside, `3`. At zero transverse momentum `P` is one site. Traced in integers with the plain rule, slab `[0, 240)` half-cells, start at `-32`, for each of the three in-beat orders of the sizes (`1,1,2,1,1`, `2,1,1,1,1`, `1,1,1,1,2`): the site is at `8` after beat 6, `236` after beat 25, `244` after beat 26 (it clears the exit trap `[x1 - z, x1)`), then `250, 256, 262, 268, 274` after beats 27 to 31. Party B sits at half-cell `274`: the site is on `x_B` at the end of beat 31 exactly, and `(g_A + g_B)/3 + W/6 = 33/3 + 20 = 31` with no ceiling. The weight lands on `x_B` whole at beat 31, so `Delta = ((1 - e)/2)(0.25 - 1) = -0.0074255` exactly there (arith: `0.0099006635 x -0.75 = -0.00742550`), and `Delta = 0` exactly at beats `1..30` and at every beat after 31 until the ring wraps. The front of the whole reachability set is the same trajectory (the site is the front), so the packet-pattern row has first non-zero amplitude at `x_B` at beat 31 as well. Gates G-SLAB, G-ARRIVE.

**A9 (the third, three bits).** The parity state on three bits, the third the XOR of the first two, has all three pair marginals uniform, `S_pairwise = 0` and `S_total = ln 2` (CIRISOntology `Core/Third.lean`: `parity_corr_eq_one`, `parity_pair_independent_12`, `parity_pair_independent_13`, `parity_pair_independent_23`, `pairwise_blind_to_parity`, `third_sees_parity`). For every probability state on three binary slots the whole-only share is at most `ln 2` (`ThirdCap.lean`: `share_le_log_two`; the general form `share_le_log_card_third`; the attained maximum `share_max_eq_log_two`). Cited, not copied.

**A10 (the word, five bits).** The sixteen even-parity words on five bits: every four of the five bits are independent and uniform (the fifth is the parity of the other four), so every proper subset of bits has multi-information `0`, and the five together have `5 ln 2 - 4 ln 2 = ln 2`. For every one of the `S(5, 3) = 25` groupings of the five bits into three non-empty slots, any two slots omit at least one bit, so their joint is uniform on their alphabet; the maximum-entropy state with those three pair marginals is the uniform state, `H = 5 ln 2`, against `H(p) = 4 ln 2`, so `share = ln 2` exactly at every grouping. The grouped alphabets are not binary, so `share_le_log_card_third` caps the share at `ln` of the third slot's alphabet size, at least `ln 2`. Gates G-WORD, G-HB.

**A11 (the held patterns hold copy content, not the third).** In D2 the three bits satisfy `x_j = sigma_j s` with fixed signs: three copies of one fair bit. Each pair is perfectly correlated, `I(x_i; x_j) = ln 2`, the three together `S_total = 3 ln 2 - ln 2 = 2 ln 2`, and the maximum-entropy state with the three pair marginals is the state itself (the pair marginals fix the whole), so `share = 0`. A pair sees all of it. This is redundancy, not a quantum state whose correlations no local model gives. Gate G-COPY.

**A12 (same cell, C = 1).** From A3(ii), `A eps A^T = det(A) eps`: two walkers at the same cell are in the singlet for every cell and every `t` (odd included) with `det A_x != 0`, `p_xx = det(A_x)^2`, `S_free = 2 sqrt 2`. The relation `A_(-x) = (-1)^t J A_x J^(-1)`, `J = [[0, -1], [1, 0]]`, holds (proof: `J C J^(-1) = -C`, `J P_R J^(-1) = P_L`, `J P_L J^(-1) = P_R`, so `J R J^(-1) = -L`, `J L J^(-1) = -R`), so at `x = 0` and even `t`, `A_0` commutes with `J` and has the form `c I + d J`, a scaled rotation. For a mirror pair `(x, -x)`: `C = 2 sigma_1^2 sigma_2^2/(sigma_1^4 + sigma_2^4)` with `sigma_1, sigma_2` the singular values of `A_x`, and `p = (sigma_1^4 + sigma_2^4)/2`. Gate G-MIRROR.

## 5. Part A values (arith; the instrument re-derives each; a gate compares with the formula in `f64`)

`a = 0.9`, `a^2 = 0.81`, `b^2 = 0.19`, `ab = 0.392301`, `u = 1.1e-16`. Printed figures are for the reader; the gates use the formulas.

**Exact amplitude matrices.** `A_1^(1) = R`, `A_(-1)^(1) = L`. `A_2^(2) = a R`, `A_(-2)^(2) = -a L`, `A_0^(2) = b [[b, -a], [a, b]]` (a scaled rotation, `det = b^2 = 0.19`). `A_1^(3) = [[2ab^2, b(b^2 - a^2)], [a^2 b, ab^2]] = [[0.342, -0.270252], [0.353071, 0.171]]`, `det = a^2 b^2 = 0.1539`. `A_0^(4) = [[P, -Q], [Q, P]]` with `P = b^2(b^2 - 2a^2)`, `Q = ab(2b^2 - a^2)`, `det = P^2 + Q^2 = 0.102277`. `A_2^(4) = [[3a^2 b^2, ab(2b^2 - a^2)], [a^3 b, a^2 b^2]]`, `det = a^4 b^2 = 0.124659`. Cells at the cone edge, `|x| = t`, have rank 1.

| quantity | value |
|---|---|
| `t = 2`, cells `(0, 0)`: `C`, `S_free`, `p` | `1`, `2 sqrt 2 = 2.828427`, `b^4 = 0.0361` |
| `t = 3`, cells `(-1, +1)` (`d = 2`): `C`, `S_free`, `p` | `0.66816`, `2.40536`, `0.035448` |
| `t = 3`, cells at `+-3` against any cell: `C`, `S_free` | `0`, `2` |
| `sum_x |det A_x|` at `t = 2, 3, 4` | `0.19`, `0.3078`, `0.351595` (the `p`-weighted mean concurrence over all cell pairs is its square: `0.0361, 0.09474, 0.12362`) |
| F1: `S_e` of a `C = 1` pair, both parties reading `h` (`2 sqrt 2 e^2`) | `h = 0`: `2.82843`; `0.02`: `2.71752`; `0.1`: `2.31572`; `0.173287`: `2.00000`; `0.5`: `1.04052`; `2.001953`: `0.05160`; projective: `0` |
| F3: `S_F3` of a `C = 1` pair, both reading (`2 sqrt(1 + e^4)`) | `h = 0`: `2.82843`; `0.02`: `2.77353`; `0.1`: `2.58482`; `0.173287`: `2.44949`; `0.5`: `2.13104`; `2.001953`: `2.00033`; projective: `2` |
| F2: `S` of a `C = 1` pair | `2.82843` at every `h`, the projective included |
| F1, one party reads `h = 0.02` (`2 sqrt 2 e`) | `2.77242` |
| F1 threshold on `S_plane` for a violation at the banked strength | `S_plane > 2/e^2 = 2 e^0.04 = 2.08162`; block `(1, C)`: `C > 0.2886`; block `(C, C)`: `C > 0.7360`; block `(C, 0)`: none |
| F1 `S_plane` to cross `2` at `h = 0.1` | `2 e^0.2 = 2.44281` (`C > 0.7013` for `(1, C)`) |
| `h` at which a pair with `S_plane = s` crosses `2` (F1) | `h = (1/2) ln(s/2)`: `s = 2.08162` gives `0.0200`; `s = 2.40536` gives `0.0923`; `s = 2.82843` gives `0.1733` |
| protocol B-IN, `t' = 1`, `x_B = +1`, `-1` | `Delta = 0.0099006635 x (0.68474255 - 0.81) = -1.2401e-3`, and `+1.2401e-3` (`0.68474255 = (a n_3 + b n_1)^2`, `n = chi_axis`; the two cell totals sum to `0`) |
| protocol B-IN, `t' = 1`, `|x_B| >= 2` | exactly `0` (no walker there in either run; the gate that has content is B-OUT) |
| protocol B, `||Delta||_1` (over cells, total density) upper bound at every `t'` | `1 - e = 0.0198013` (from `Delta = ((1 - e)/2)(p_1 - p_psi)` and `||p_1 - p_psi||_1 <= 2`) |
| `sin(pi x 0.15)^2/pi^2` | `0.206107/9.869604 = 0.0208827` |
| protocol C, A7, `lambda = 0.05`, `t_b = 1`, `beta_t = 0.15`: `Q`/`P` weight ratio `((n - 0.15)/(6.15 + n))^2` | `n = 1, 2, 5, 10, 20`: `0.0141, 0.0515, 0.189, 0.372, 0.576` |
| protocol C, same point, per-cell `Delta(3 + n)` | `n = 1`: `-0.0074255 x (0.028904 - 4.085e-4) = -2.116e-4`; `n = 10`: `-1.004e-6`; `n = 20`: `-1.668e-7` |
| protocol C, same point, cumulative `D(d)` | `d = 10`: `-6.664e-6`; `d = 20`: `-1.967e-6` (`psi'(9.85) = 0.106851`, `psi'(16.15) = 0.063876`, `psi'(19.85) = 0.051668`, `psi'(26.15) = 0.038981`) |
| protocol C, same point, ratios `d = 10` to `d = 20` | per cell `6.02`, cumulative `3.39` |
| protocol C, `d = 10`, `lambda = 0.05` to `0.025`, per cell | `3.90` (`beta_t = 0.15`, `0.075`; `sin^2` `0.206107`, `0.054497`) |
| A8 arrival, zero transverse row | `n_arr = 31`; `Delta = -0.0074255` at beat 31, `0` at every other beat |
| protocol C-slab, `x_B` | half-cell `274` |

## 6. Part C: blind predictions, each individually

Each states the number, the window, the arithmetic that gives the window, and why the definitions do not decide it. Checks decided by Part A are in section 5 and are gates.

**PC-1 (the bulk concurrence of the walk).** `W(t) = sum_x |det A_x^(t)|`; the `p`-weighted mean concurrence over all cell pairs is `W^2` (from `C_xy p_xy = |det A_x||det A_y|`). Prediction: `W(16)` and `W(32)` lie in `[0.30, 0.60]`.
- Arithmetic: `W(2) = 0.19`, `W(3) = 0.3078`, `W(4) = 0.351595`; `|det A| <= ||A||_F^2/2` and `sum_x ||A_x||_F^2 = 2`, so `W <= 1`. In the bulk each `A_x` is a sum of two rank-one terms from two stationary momenta; the determinant of such a sum is a product of the two coefficients and has no phase oscillation, so `W` converges. The edges `0.30` and `0.60` bracket the `t = 3, 4` values and sit below the bound `1`; they are not derived from the bulk integral.
- Why open: the bulk integral of the product of the two stationary-point coefficients was not computed by anyone. The reviewer's interpolation of his off-coin values to `a = 0.9` (`0.29` to `0.30`) lies on the lower edge; the stake keeps the edge and the line decides.

**PC-2 (violation at separation, at the banked strength).** At `t = 32`, for each `n0`, there is at least one announced pair with `d >= 8`, `p_xy >= 1e-6` and `S_e(h = 0.02) > 2` (F1). Equivalently the best such pair has `S_plane > 2.08162`.
- Arithmetic: a pair at `d = 2`, `t = 3` already has `S_free = 2.40536` (`C = 0.668`); the condition for `d >= 8` is `C > 0.2886` if the plane block holds `(1, C)` and `C > 0.7360` if it holds `(C, C)` (no violation if it holds `(C, 0)`); `C = 2 kappa_1 kappa_2/(kappa_1^2 + kappa_2^2) > 0.2886` is a condition number of `K` below `6.8` and `C > 0.7360` is below `2.2` (solve `c + 1/c = 2/C`: `6.93` gives `c = 6.78`; `2.717` gives `c = 2.19`). Among the 32 or fewer unordered pairs at each `d` some `K` is that well conditioned.
- Why open: nobody computed `K` for the cells of the bulk at `a = 0.9`; the plane block's singular values depend on `n0`.

**PC-3 (how far the violation survives in `h`, F1).** At `t = 32`, the best pair with `d >= 8` at each `n0` crosses `S_e = 2` at an `h` in `(0.0200, 0.1733]`: this window is a check (PC-2 and A4: `h = (1/2) ln(S_plane/2)`, `S_plane = 2.08162` gives `0.0200`, the maximally entangled `2.82843` gives `0.1733`). The bet is the branch CROSS-LOW (violation at `h = 0.02`, none at `h = 0.1`), which holds if the best `S_plane < 2.44281` (`h = 0.1`).
- Arithmetic: the `t = 3` mirror pair `2.40536` gives `h = 0.0923`; CROSS-LOW rests on the bulk pairs at `d >= 8` being no better than that.
- Why open: PC-2's number for the best pair. The reviewer's off-coin runs read the best pair's `S_plane` between `2.78` and `2.82`, which is CROSS-MID; the author has seen it, and the stake keeps CROSS-LOW because those runs are not at the staked coin.

**PC-4 (separation does not kill it).** At `t = 32` and the banked strength (F1), `E(d) = max over announced pairs at separation d of (S_e - 2)^+` satisfies `E(32) >= 0.5 E(2)`.
- Arithmetic: `E(d)` is a maximum over `33 - d/2` unordered pairs, `32` at `d = 2` and `17` at `d = 32`. No factor in `C_xy` or `S_e` depends on `d` except through the two cells' filters, and a pair of cells near the cone's edge (rank-one filters, `C = 0`) is a larger share of the pairs at large `d`.
- Why open: the distribution of `C_xy` over cell pairs at `a = 0.9` is not known, and the best `S_plane` can fall with `d/t`. The reviewer's off-coin rows read `E(32)/E(2)` as `0` or small in nine of ten rows; the author has seen it; the claim stays and the run at the staked coin decides.

**PC-5 (the reach of a read, inside the cone).** Protocol B-IN at `t' = 32`: `||Delta||_1/(1 - e)` over cells (total density) lies in `[0.36, 0.44]`.
- Arithmetic: `Delta = ((1 - e)/2)(p_1 - p_psi)`. For `chi_axis`, `sigma_n psi = (0.5, 0.866025)`, real: `|alpha|^2 - |beta|^2 = -0.5` and `Re(alpha beta^*) = 0.4330`. Konno's limit law for the real coin: the density of the position over `t` is `f(v) = (b/pi)/((1 - v^2) sqrt(a^2 - v^2)) [1 + c v]` on `|v| < a`, `c = |alpha|^2 - |beta|^2 + 2(b/a) Re(alpha beta^*)` (this walk moves the upper component right, so the bracket is `1 + c v`; the sign does not change an L1 norm). For `psi = (1, 0)`, `c = 1`. For `sigma_n psi`, `c = -0.5 + 2 (0.484322)(0.4330) = -0.0806`. So `p_1 - p_psi = -1.0806 v f_0(v)` and `||p_1 - p_psi||_1 = 1.0806 integral |v| f_0 dv`, with `integral |v| f_0 dv = (2/pi) arctan(a/b) = (2/pi)(1.11977) = 0.71287` (substitute `u = v^2`, then `w = sqrt(a^2 - u)`; at `a = 1/sqrt 2` it gives `1/2`, the Hadamard value). So the limit is `1.0806 x 0.71287 = 0.7703` and `||Delta||_1/(1 - e) = 0.7703/2 = 0.3852`. The window is the limit `-0.02` to `+0.045` (`0.365` to `0.430`, rounded out to `0.36` and `0.44`): the finite-frame value of the oscillating densities sits in that band of the smooth limit at the reviewer's off-coin frames and does not converge to it.
- Why open: the finite-frame L1 distance of the oscillating densities is not given by the limit law; the band was read at other coins.

**PC-6 (the reach of the drive: scaling, at the packet patterns).** Protocol C at the three packet patterns, `t_b = 1`, `lambda = 0.05` for (a), `d` in `{10, 20}`: (a) the ratio of the far change at `d = 10` to that at `d = 20` lies in `[5.1, 6.9]` per cell and in `[2.9, 3.9]` cumulative; (b) the per-cell ratio at `d = 10` between `lambda = 0.05` and `0.025` lies in `[3.5, 4.1]`.
- Arithmetic (both sectors): at zero transverse momentum the per-cell ratio is `6.02` and the cumulative ratio `3.39` (section 5; the per-cell change falls as `1/d^3` at large `d`, not `1/d^2`: the `Q` tail cancels part of the `P` tail); (b) at zero transverse momentum is `3.90`, and the first-order sum of single sub-step tails gives `3.99` (`S_beta(0.05)/S_beta(0.025) = 0.470270/0.235499`, squared). The windows are the zero-transverse closed values with `+-15 %` for (a), and `[3.5, 4.1]` (unchanged) for (b), around `3.90` and `3.99`.
- Why open: at nonzero transverse momentum the sectors mix between sub-steps and the change depends on the pattern; only the zero-transverse case is closed (A7).

**PC-7 (the slab's front).** Protocol C-slab: SLAB-EXACT, the first beat with non-zero amplitude and non-zero `Delta` at `x_B` (half-cell `274`) is `31`, for both transverse rows.
- Arithmetic: A8: `(g_A + g_B)/3 + W/6 = 33/3 + 20 = 31`, and the integer trace puts the single site at `274` after beat 31 in all three in-beat orders. The zero-transverse row is decided by the trace; the packet-pattern row is the bet: the front of the whole reachability set is the same trajectory, so its first arrival is beat 31 if the wall places no state ahead of the site.
- Why open: the packet-pattern row's wall action on the spread amplitude was not traced by hand.

**PC-8 (the third in the held patterns).** All 12 patterns held at three places give copy content (A11): pair `I = ln 2`, `S_total = 2 ln 2`, `share = 0`. This is decided by the carrier of D2; it is a check (G-COPY), listed so that line D-PAT has its predicted branch.

## 7. Branches (every line a total partition: exactly one branch fires)

Each line is evaluated per `n0` where `n0` enters (two BRANCH lines), at the staked points of section 3. `bar_S = 1e-9`, `p_min = 1e-6` (section 8).

**Line A-VIOL (F1).** `d_max` is the largest `d` at which some announced pair at `t = 32` has `S_e(h = 0.02) > 2 + bar_S`. **VIOL-FAR:** `d_max >= 8`. **VIOL-NEAR:** `2 <= d_max < 8`. **VIOL-ZERO:** no pair with `d >= 2` violates (only `d = 0`). PC-2 predicts VIOL-FAR.

**Line A-CROSS (F1).** For the best pair with `d >= 8` at `t = 32`: **CROSS-NONE:** `S_e(0.02) <= 2 + bar_S`. **CROSS-LOW:** `S_e(0.02) > 2 + bar_S` and `S_e(0.1) <= 2 + bar_S`. **CROSS-MID:** `S_e(0.1) > 2 + bar_S` and `S_e(0.173287) <= 2 + bar_S`. **CROSS-HIGH:** `S_e(0.173287) > 2 + bar_S`. (`S_e(0.173287) = S_plane/sqrt 2`, which exceeds 2 only for `S_plane > 2.828`, that is only for `C = 1`; CROSS-HIGH is listed so that the partition is total.) PC-3 predicts CROSS-LOW.

**Line A-F3.** For the best pair with `d >= 8` at `t = 32` (family F3): **F3-ALL:** `S_F3 > 2 + bar_S` at every `h` of the ladder below the projective read. **F3-SOME:** at some, not all. **F3-NONE:** at none. The theorem for the `C = 1` control is F3-ALL (G-VIS); the line reads the far pair.

**Line A-SEP (F1).** `E(d)` as in PC-4, `t = 32`. **SEP-ABSENT:** `E(2) = 0`. **SEP-HOLD:** `E(2) > 0` and `E(32) >= 0.5 E(2)`. **SEP-FALL:** `E(2) > 0` and `0 < E(32) < 0.5 E(2)`. **SEP-GONE:** `E(2) > 0` and `E(32) = 0`. PC-4 predicts SEP-HOLD.

**Line A-BULK.** `W(t)` at `t = 16` and `t = 32`: **BULK-MID:** both in `[0.30, 0.60]`. **BULK-LOW:** either below `0.30`. **BULK-HIGH:** either above `0.60`, none below `0.30`. PC-1 predicts BULK-MID.

**Line A-ALIGN.** `S` of family F2 at each `h` on the ladder against `h = 0`: **ALIGN-FREE:** equal to `1e-9` at every `h`, the projective included. **ALIGN-COST:** otherwise (B0).

**Line A-SINGLE.** G-SINGLE green and, for every announced single-walker pair, `S_tern = 0` to the bit and `J_CH = -(p_A + p_B)`: **SINGLE-NULL.** Otherwise B0.

**Line B-OUT.** The bit identity of protocol B-OUT outside the read's cone at every staked `(t_r, x_A, t')`: **OUT-ZERO:** all bits equal and the occupied-cell count is positive at every staked row. **OUT-LEAK:** otherwise (B0: the walk has a cone).

**Line B-IN.** `||Delta||_1/(1 - e)` at `t' = 32`. **IN-MET:** in `[0.36, 0.44]`. **IN-LOW:** below `0.36`. **IN-HIGH:** above `0.44`. PC-5 predicts IN-MET. Also printed: `Delta` at every cell inside the cone at `t' = 1, 2, 4`, the edge-cell values, `||Delta||_1` against `1 - e`, and the unstaked row with the walker's spin `(1, i)/sqrt 2`.

**Line B-PAIR.** Protocol B2 at every `(x_A, x_B, t_r, t')` on the staked grid: **PAIR-NS:** all `|Delta| <= 3e-13`. **PAIR-SIGNAL:** otherwise (B0).

**Line C-SIG.** For protocol C at each `lambda`, each of the four transverse rows, `t_b` in `{1, 2}` and each `d` of `{2, 5, 10, 20}` (96 cells, right side): the far change `|Delta(3 t_b + d)|` against the undriven contrast (exactly `0` in both runs, outside the undriven walk's cone). **SIG-ALL:** every one of the 96 exceeds `1e-13` and the undriven contrast is exactly `0` in all. **SIG-SOME:** some exceed and some do not. **SIG-NONE:** none exceeds. SIG-ALL is expected.

**Line C-SCALE.** PC-6: **SCALE-MET:** (a) (per cell and cumulative) and (b) all in their windows at all three patterns. **SCALE-D:** (a) fails, (b) holds. **SCALE-L:** (b) fails, (a) holds. **SCALE-BOTH:** both fail.

**Line C-CLOSED.** G-TAIL green is required for the zero-transverse row; the printed zero-transverse far changes equal A7 to the gate's bar.

**Line C-SLAB.** The first beat `n_first` at which `Delta` at `x_B` is non-zero, both transverse rows. **SLAB-EXACT:** `n_first = 31` in both. **SLAB-PLUS:** `n_first = 32` in some row, none lower. **SLAB-MINUS:** `n_first = 30` or lower in some row. **SLAB-OTHER:** the rows disagree in a way not covered, or no non-zero `Delta`. The reachability gate: `n_first` for the packet row equals the reachability beat (G-ARRIVE); failure is B0.

**Line D-WORD.** The five-bit word at all 25 groupings: **WORD-THIRD:** `share = ln 2` to `1e-12` at every grouping and every proper subset of bits has multi-information `0`. **WORD-OTHER:** otherwise (B0: the word table is wrong).

**Line D-PAT.** The 12 patterns of D2: **PAT-PAIRVISIBLE:** every pattern has `I(x_i; x_j) = ln 2` for the three pairs, `S_total = 2 ln 2`, `share < 1e-12`. **PAT-THIRD:** some pattern has pair `I < 1e-12` and `S_total > 0.5 ln 2`. **PAT-OTHER:** anything else. Under the D2 carrier PAT-THIRD cannot fire, so the line is a gate in effect: PAT-OTHER is B0. PC-8 predicts PAT-PAIRVISIBLE.

**B0.** Any gate red, or any plant not convicted by its named gate: instrument fault, nothing is read.

**A structure not listed.** An outcome that fits no line is recorded in the table, gets no label, and opens BELL-2.

**What each branch opens.** VIOL-FAR: BELL-2 stakes the same pair set against a drive and a three-walker test (not decided 11). VIOL-ZERO: the walk keeps the singlet only at coincidence; BELL-2 reads why. SIG-ALL: a read changes far statistics in the driven walk N of DRIFT-1, at the closed-form size at zero transverse momentum; the other candidates of DRIFT-2 (`K_R`, the local generators, the whole hops) are not read here. SLAB-EXACT: the slab passes the change at its own hard cone of two cells per frame; nothing crosses that cone, and the stake owes a read of the front against the wall's reflection. PAT-PAIRVISIBLE: the third lives in the words (arm D1) and is absent from the held patterns; the sum-lock of READ-1 A16 and the copy content of A11 are one kind.

## 8. Gates (any red: branch B0, nothing is read). Each with its bar, the derivation of the bar, and the plants that convict it

Rounding model: `u = 1.1e-16` per flop; one frame update of `A_x` is a 2x2 real product, 8 flops per entry, so the error of an entry after `t` frames is at most `8 u t` (linear worst case): `3.5e-15` at `t = 4`, `2.8e-14` at `t = 32`. Every gate compares the run with the formula evaluated in `f64`, not with a printed literal. Every gate prints `n_cases`; `n_cases = 0` is red, so no gate passes on zero reads.

| gate | statement | bar | derivation of the bar | plants |
|---|---|---|---|---|
| G-NORM | `sum_x ||A_x^(t)||_F^2 = 2` and `sum_xy p_xy = 1` for `t` in `{1..64}` | `2e-12` | `2 eps_A sum|entries|`: `sum |entries| <= sqrt(4 (2t + 1)) sqrt 2 = 22.8` at `t = 32`, `eps_A = 2.8e-14`: `1.3e-12` | 11, 20 |
| G-CONE | `A_x^(t) = 0` bit-exact for `|x| > t`; the shift never moves a cell by more than one | exact | amplitudes outside the cone are never written | 11 |
| G-CLOSED | `A_x^(t)` for `t <= 4` equals the matrices of section 5 evaluated in `f64`; `C`, `S_free`, `p` of the `t = 2, 3` pairs equal the formulas of A3, A12 evaluated in `f64`; `W(2), W(3), W(4)` equal `b^2`, `2 a^2 b^2`, `P^2 + Q^2 + 2 a^4 b^2` in `f64` | `5e-15` on entries (`8 u t` at `t = 4` is `3.5e-15`); `1e-9` on `C`, `S`, `p` (G-S) | `8 u t`; for `C`, `S` the bar of G-S | 08, 09, 10 |
| G-JOINT | the cell-resolved spin state `A_x eps A_y^T/sqrt 2` equals the same read from the explicit joint evolution `U Psi U^T` on `(2(2t + 1))^2` amplitudes, at `t <= 16` | `1e-13` | the explicit evolution is two 2x2-per-cell steps per frame on each index: `4 x 8 u t = 7e-14` at `t = 16` | 08 |
| G-DET | `A eps A^T = det(A) eps` on every `A_x`, and `C_xx = 1`, `S_free = 2 sqrt 2` at every same-cell pair with `det != 0`; for pairs with `|y| < t` the `K` route `C = 2 kappa_1 kappa_2/(kappa_1^2 + kappa_2^2)` equals `C = 2|det M|/||M||_F^2`; pairs with `|y| = t` by the `M` route only, `C = 0` | `1e-9` | the `K` route inverts `A_y`; off the edge no pair with `p >= 1e-6` had a condition number of `A_y` above `1e3`: `8 u t x 1e3 x 4 = 1e-10`, bar 10 times | 08, 09 |
| G-MIRROR | for mirror pairs `(x, -x)`: `C = 2 sigma_1^2 sigma_2^2/(sigma_1^4 + sigma_2^4)` and `A_(-x) = (-1)^t J A_x J^(-1)` | `1e-9` and `1e-13` | as G-DET; the relation is entrywise, `8 u t x 4` | 08 |
| G-S | `S_free` and `S_e` by two routes: (a) `2 sqrt(1 + C^2)` from `C = 2|det M|/||M||_F^2` and the closed forms of A4; (b) the correlation tensor `T` of the normalised state, its SVD, and the Kraus-evolved density matrix | `1e-9` for `p_xy >= 1e-6` | error of a `M` entry `<= 2 eps_A + 2u = 6e-14`; normalised by `sqrt(p) >= 1e-3`: `6e-11`; `T` is quadratic: `1.2e-10`; `S` sums 4 terms: `5e-10`; bar `1e-9` | 01, 02, 08, 15 |
| G-OPT | the closed-form optimal angles reach `S_e`; an independent search (720-angle scan, then golden-section refinement of each angle to `1e-6`) finds no setting above the closed form by more than the bar | `1e-8` | near the maximum `S` is quadratic in each angle error: `4 (1e-5)^2 = 4e-10`; bar 25 times that | 01 |
| G-VIS | with `h` on the ladder, the Kraus-evolved value equals the closed form: F1 `e^2 S_plane` (both reading), `e S_plane` (one reading); F3 `2 sqrt(s_1^2 + s_2^2)` of `D T D`; for the `C = 1` control `2 sqrt 2 e^2` (F1) and `2 sqrt(1 + e^4)` (F3) | `1e-9` | as G-S | 05, 06, 21 |
| G-ALIGN | F2 value at every `h`, including `e = 0`, equals F2 at `h = 0` | `1e-9` | as G-S | 05 |
| G-TSIR | every printed `S_cond` is at most `2 sqrt 2 + 1e-9`; F1 rows `S_e <= e^2 2 sqrt(1 + C^2) + 1e-9`; F3 rows `S_F3 <= 2 sqrt(1 + C^2) + 1e-9`; at least one row is within `1e-9` of `2 sqrt 2` (the same-cell pairs, `C = 1` at every `t` with `det != 0`) | `1e-9` | as G-S; the attaining row guards against a gate that passes by bounding nothing | 16 |
| G-CTRL-E | the maximally entangled control: the singlet at `t = 0` (both walkers at the origin, `A_0 = I`) gives `S_cond = 2 sqrt 2` at `h = 0` and the F1, F3 rows of section 5 at every `h` | `1e-9` | as G-S | 04, 16 |
| G-CTRL-P | the product control: the same walk started from `|r>|r>`: `C = 0` and `S_free = 2` to `1e-9` for every announced pair with `p >= p_min`; the F1 value `S_plane <= 2` (equal to 2 only when both Bloch vectors lie in the plane perpendicular to `n0`); `n_cases` printed | `1e-9` | as G-S | 04 |
| G-TERN | `S_tern = p_xy S_cond` for every pair, with no click coded as `0`; the single-walker pairs have `<A B> = 0` | `1e-12` relative to `p_xy` | one multiplication; `3u` relative, bar `1e-12` | 07, 15 |
| G-SINGLE | A5: single walker, every announced pair of cells and every setting: `S_tern = 0` to the bit, `J_CH = -(p_A(+|0) + p_B(+|0))` | bit equality on `S_tern`; `1e-13` on `J_CH` | the joint click probability is a product of two projectors on one cell vector: exactly `0`; `J_CH` is two sums of `<= 130` squares: `130 x 3u = 4.3e-14` | 07 |
| G-TP | the read `E` on the cell is trace preserving: the summed density after the read equals before, for every `h` of the ladder, branch weights `(1 + e)/2` and `(1 - e)/2` | `5e-15` | `<= 8` flops per amplitude over `<= 130` amplitudes: summed in relative terms `8 u x 6 = 5e-15` | 12 |
| G-B1ZERO | protocol B-OUT: `Delta` equals `0` by bit equality of the two runs at every cell outside the read's cone, every staked `(t_r, x_A, t')`; the gate counts the cells outside the cone with `p_noread > 0` and is red if the count is `0` | exact; count `> 0` | A6: identical operands | 03, 17, 22 |
| G-B1IN | protocol B-IN at `t' = 1`: `Delta(+1)` and `Delta(-1)` equal `+-0.00990066335 (0.68474255 - 0.81)` evaluated in `f64` from `a`, `b`, `n`, `e` | `2e-15` | each of the two densities is two products and a sum (about 6 flops) of magnitude `0.8` after the `K0'` scaling: `6 u x 0.8 = 5.3e-16` each; the difference `1.1e-15`; bar `2e-15` | 03, 17 |
| G-B2 | protocol B2: `Delta` of walker 2's reduced distribution under party A's read, all `(x_A, x_B, t_r, t')` of the grid with `t' <= 32` | `3e-13` | A6b: `4 (2 t + 1) x 8 u = 2.3e-13` at `t = 32` | 02 |
| G-REDUCED | walker 2's reduced distribution at frame `t'` (no read) equals the single walk's density from the maximally mixed spin at frame `t'`, every `t' <= 32`; the read-run's distribution at the same frame equals it too | `3e-13` | as G-B2 | 17 |
| G-TAIL | protocol C, zero transverse momentum, drive axis 3: the weights of the `P` and `Q` sector at cells `3 t_b + n` equal the ring transforms of `exp(-i beta_t lift)` and its mirror; `Delta` equals A7's two-sector formula (both signs, left and right) evaluated in `f64`; the infinite-row trigamma form equals it up to the ring's aliasing `2 sin^2(pi beta_t)/(pi^2 L)`, `L = 2048` cells | on a weight `w^2`: `1e-12 |w|`; on `Delta`: `0.0074255 (1e-12 |w_P| + 1e-12 |w_Q|)` | direct sum of `L = 4096` terms: amplitude error `<= 4096 u max|w| = 4.5e-13`, weight error `2 |w| x 4.5e-13 = 9e-13 |w|`, rounded up to `1e-12 |w|`; relative so that the cells nearest the front (`|w| = 0.17`) carry `1.7e-13` | 13, 23 |
| G-SLAB | the S2 permutation is a bijection (no clash, no hole) for `z` in `{1, 2}`; the norm after `n` beats is 1 | `1e-12` at 31 beats | one 2x2 product per state per sub-step, 15 sub-steps per beat: `15 x 8 u = 1.3e-14` per beat; `31 x 1.3e-14 = 4e-13` | 14 |
| G-ARRIVE | zero-transverse row: the single site's half-cell after each of beats `1..31` equals the integer trace of section 5 (`8` after 6, `236` after 25, `244` after 26, `250, 256, 262, 268, 274` after 27 to 31) for all three in-beat orders, and `Delta` is non-zero only at beat 31; packet row: the first non-zero amplitude at `x_B` equals the first beat at which the reachability set (booleans, same permutations, same sub-step list) contains `x_B` | exact | integer positions; for the packet row a product with a zero operand is exactly `0`, and the on-site rotations there are not the identity | 14, 18, 24 |
| G-WORD | the table has 16 words, all of even parity; every proper subset of the five bits has multi-information `< 1e-12`; all 25 groupings give `share = ln 2` by the engine's IPF and by the closed form `5 ln 2 - 4 ln 2` | `1e-12` | entropies of dyadic rationals in `f64`: a few ulps of `2.77`, each `4.4e-16`, summed over 32 terms: `1.4e-14`; IPF converged to `1e-13` per sweep, 40 sweeps | 18, 19 |
| G-HB | entropies in nats: `H(uniform on 16) = 4 ln 2 = 2.772589` | `1e-12` | `ln` evaluated once, `2.77 x 4 u` plus the sum of 16 terms: `1e-14`; bar `1e-12` | 19 |
| G-COPY | D2: for each of the 12 patterns the bits `x_j` are `sigma_j s` with `sigma_j` read from `beat_from`/`bloch_axis` at the three places (axis parallel or antiparallel to `n` to `1e-9`); pair `I = ln 2`, `S_total = 2 ln 2`, `share = 0` | `1e-12` | `sigma_j` signs are exact; entropies of dyadic rationals | 18 |
| G-RIG | the 108 patterns' place sets equal HELD-READS-1B's: 36 at one, 60 at two, 12 at three | exact counts | integer counts | 18 |

## 9. Plants (each deliberate fault is a code path; each must turn the named gate red; every plant is a run after the gates and the rest)

| id | planted fault | gate that convicts it | why an honest instrument convicts it |
|---|---|---|---|
| 01 | the minus sign of CHSH placed on `<A_0 B_0>` instead of `<A_1 B_1>`, or party B's setting list used by party A | G-OPT and G-S | the closed-form angles no longer reach `S_e` for the labelled expression; the independent search finds a setting above it by `O(1)` |
| 02 | party B's statistics computed after conditioning on party A's outcome | G-B2 (and G-S) | `Delta` is `O(1)`: the conditional distribution of walker 2 differs from the marginal by the correlation |
| 03 | the cone check off by one cell: the cell at distance exactly `t' - t_r` treated as outside | G-B1ZERO (occupied cell at the edge differs) and G-B1IN | `Delta(+1, t' = 1) = -1.2401e-3` is non-zero and the plant calls it zero; at later frames the edge cell carries `Delta != 0` |
| 04 | a product state labelled entangled (the control's start `|r>|r>` run as the singlet) | G-CTRL-E (and G-CTRL-P) | the control gives `2` where `2 sqrt 2` is required |
| 05 | `E` applied at both places when one was staked; and the converse | G-VIS | `e^2 S` against `e S`: `2.71752` against `2.77242` at `h = 0.02`, `0.0549` apart |
| 06 | `e` used in place of `e^2` for the two-party visibility | G-VIS | `2.77242` against `2.71752` |
| 07 | no click coded as `+1` instead of `0` | G-TERN and G-SINGLE | `S_tern` of a single walker is non-zero and `S_tern != p_xy S_cond` |
| 08 | the position projector omitted: the spin read taken on the whole walker's reduced spin (position traced) | G-CLOSED, G-JOINT and G-DET | `C` of the `t = 3` mirror pair is `0.66816`; the traced-position spin state is mixed and has `C = 0` |
| 09 | `A_y` used in place of `A_y^T` in `M_xy` | G-CLOSED and G-DET | at an off-point coin the mirror pair's `p` reads `0.00768` against `0.00688` and `C` `0.788` against `0.880`; the same-cell pair has `C = 1` against `0.882`: differences in the second figure |
| 10 | the coin applied after the shift (`C A_x C` propagators) | G-CLOSED (entries only) | the entries `A_x` differ from the closed forms; every `K`, `C_xy`, `p_xy` and `S` is unchanged, the cone is unchanged and `J C = -C J` keeps the mirror relation, so no other gate can convict it |
| 11 | a right-mover shifted two cells on one frame | G-CONE and G-NORM | amplitude beyond `t`; the cell-sum of norms breaks |
| 12 | the read's Kraus `K0 = sqrt((1 + e)/2) I` replaced by `K0 = sqrt((1 + e)/2) Pi_x` only (the other cells dropped) | G-TP | the trace falls by the weight outside the cell, `O(1)` |
| 13 | the drive's `beta` doubled (`beta = lambda z` instead of `lambda z/2`) | G-TAIL | `beta_t = 0.3` against `0.15`: `sin^2` is `0.6545` against `0.2061` |
| 14 | the slab's wall without the spin flip (a non-bijection) | G-SLAB and G-ARRIVE | clashes: the norm is not conserved; the site's trace differs |
| 15 | `S_tern` reported where `S_cond` is staked (label swap) | G-TERN and G-S | the printed value is `p_xy` times the staked one |
| 16 | the state not normalised in the tensor `T` (`||psi||^2 = 1.03`) | G-TSIR and G-CTRL-E | `S` exceeds `2 sqrt 2` or the control misses `2 sqrt 2` |
| 17 | party B's statistics read at frame `t' - 1` in protocol B-IN or B2 | G-B1IN (protocol B) and G-REDUCED (B2) | at `t' = 1` the cell `+-1` is empty a frame early; in B2 the read-run's walker-2 distribution at frame `t'` differs from the single walk's density at `t'` |
| 18 | the word table includes the 16 odd-parity words (32 words) or the patterns' place sets are taken from the 36 one-place patterns | G-WORD, G-RIG, G-COPY and G-ARRIVE where it applies | the multi-information of a proper subset is non-zero; the counts differ |
| 19 | entropies in base 2 (`log2`) in D | G-HB and G-WORD | `4 ln 2 = 2.7726` against `4` |
| 20 | an empty pair set (every pair filtered by `p_min`) or `t = 0` rows only, run through the gates | G-NORM, G-TSIR (all gates by `n_cases = 0`) | a gate that cannot count a case is red |
| 21 | an F1 value (settings confined to the perpendicular plane) labelled F3 | G-VIS | `2 sqrt 2 e^2 = 2.71752` against `2 sqrt(1 + e^4) = 2.77353` at `h = 0.02` |
| 22 | protocol B-OUT run with the read at the origin at `t_r = 0` (spread-first dropped) | G-B1ZERO | the count of occupied cells outside the cone is `0`; the gate is red |
| 23 | V1's A7: the `Q` sector's tail omitted from `Delta` | G-TAIL | at `n = 20` the omitted term is `0.576` of the `P` weight; far above `1e-12 |w|` |
| 24 | party B at half-cell `272` (`g_B = 16`) | G-ARRIVE | the site never rests on `272` at a beat boundary; the staked non-zero `Delta` at beat 31 is absent |

## 10. Instrument plan (tasks only)

Rust only, in the engine crates, so the engine grows. Every run goes through the repository's scheduler wrapper, the literal command given in the run brief; a breach of the resource ceiling stops the run at the first breach. The largest state is `(2(2 x 32 + 1))^2 = 16,900` amplitudes for the explicit joint evolution at `t = 32`, and `258 x 258` at `t = 64` for G-NORM; the cell-resolved arms keep only the `A_x` matrices (65 real 2x2). The line walker of arm C is DRIFT-2's `drift2` code.

1. A module in `holon-closure` (`bell.rs`): the propagators `A_x^(t)`, the joint state matrix, the pair state `M_xy`, the correlation tensor and its SVD, the Kraus read at a cell, the plane block, `D T D`, the closed forms of A3, A4, A12.
2. The same module: the single-walker arm, the two-walker explicit joint evolution `U Psi U^T`, protocols B-IN, B-OUT and B2.
3. An example `bell1.rs` as a thin caller; no Python.
4. Arm C: protocol C on the DRIFT-2 line walker (undriven contrast and driven rows at the four transverse rows, the two-sector closed forms of A7), and C-slab on the slab arm with the integer trace and the reachability gate.
5. Arm D: the word table from the frame-sixteen code, the 25 groupings, the IPF share, the 12 three-place patterns from the held-pattern census, the sign vectors from `beat_from` and `bloch_axis`, the pair and total multi-information.
6. The gates of section 8 and the plants of section 9 as a `Plant` enum in the instrument; the table printer for the section 5 values and the section 7 lines.
7. Print the bars of section 8 before any read; print the section 5 values next to the run's.

## 11. What is NOT claimed

- Anything about a sample of material or a laboratory Bell test. The two walkers are two copies of the engine's position walk; the source is a singlet at one cell; the reads are the engine's.
- That the walk produces the correlation. The source puts it in; `U (x) U` cannot add to it. Arm A reads how much the click at two cells and the banked read leave.
- That the engine's banked read `E` is a physical measurement. It is applied as the engine's operator, on the walker's chirality, with the click and a projective readout around it.
- That the two senses are one. A value above 2 is a statement about correlation (sense 1). A6b says no signal crosses between the two walkers at any separation. Reach (sense 2) is read only by arms B and C.
- That the single-walker arm A(i) tests single-excitation non-locality of any physical system. The engine has no local mixing of occupation sectors, so the arm reads the walk. A spin-and-position test on one walker (one party reads chirality, the other position) is a contextuality test on one object, not two places, and is not proposed as A(i).
- That `S_cond` is a loophole-free test. It is conditioned on both walkers being found; the fair-sampling convention is the stake's. `S_tern` is printed and for `t >= 1` stays below 2 (`S_tern = p_xy S_cond`, `p_xy <= 1/2`: the largest found at `t = 1` is `0.5`, and at most `0.21` after); the `t = 0` control row has `p = 1` and `S_tern = 2 sqrt 2`.
- That the 60 patterns held at two places are two parties. Section 2 shows they are two times of one mode.
- That the driven walk's reach is a physical signal. Arm C is a statement about the drive of DRIFT-1 and the slab of DRIFT-2 and inherits their scope: the drive's step reaches across cells, and the slab is a bijection on one lattice with a wall that reflects.
- That the third found in the words (D1) is nature's or that the parity of five signs is a Bell-type object. The held patterns' three bits are copies of one bit.

## 12. Not decided from the code, and what this draft assumed

Items 1 to 14 of V1 are ruled by the review (its section 7); the ruling is stated in each line.

1. **Place.** A "place" in arms A to C is a cell of the position walk; the held record's place is a sub-step (stated in the title line of section 2). No port to `walk3.rs` in BELL-1.
2. **The single excitation's local mixing.** The engine has none. A(i) is the null arm with the stronger A5. The reference-mode arm is two walkers per party and belongs to BELL-2.
3. **The post-selection convention.** `S_cond` is the headline, with the argument that setting-independent clicks keep a local model local; `p_xy` and `S_tern` on every row. No efficiency form.
4. **The read carrier.** `E` on the walker's chirality Bloch vector, `sigma_z` the right/left population, with R3 as precedent; stated as this stake's convention. The two banked axes. Family F3 added.
5. **The source.** The singlet at one cell only (the one state with `A eps A^T = det(A) eps`). Other Bell states are a printed table, not staked.
6. **Protocol B's spin.** `(1, 0)`; origin read for B-IN; spread-first read for B-OUT; the `(1, i)/sqrt 2` row printed unstaked.
7. **The D2 carrier.** Kept as a check; renamed copy content; line D-PAT is a gate in effect.
8. **The slab's geometry.** `W = 120`, `g_A = 16`, `g_B = 17`, no ceiling.
9. **Line reduction against the three-dimensional walk for arm C.** Accepted; arm C inherits DRIFT-2's `G-RED`; the zero-transverse row is closed form only.
10. **The pair-probability cut.** `p_min = 1e-6` with the best pair's `p` printed beside every maximum and a second table at `p >= 1e-3`.
11. **A three-party Mermin test.** Not in BELL-1.
12. **A time-like Bell test on the 60.** Not in BELL-1; its own stake.
13. **Reads per party.** One read of width `h` per party; `E(e_1; n) E(e_2; n) = E(e_1 e_2; n)` is an identity, so the `2 + 1/512` row is exact.
14. **Frames.** Staked reads use `t <= 32`; `64` is G-NORM's only.

## 13. Cost, as tasks

- Write `bell.rs` (propagators, joint state, Kraus read, tensor, SVD, `D T D`, closed forms).
- Write the single-walker and two-walker arms and protocols B-IN, B-OUT, B2.
- Write the arm C caller on the DRIFT-2 line walker, with the two-sector zero-transverse closed forms, the slab integer trace and the arrival gate.
- Write arm D (word table, IPF, 25 groupings, 12 patterns, sign vectors).
- Write the 27 gates and 24 plants and the table printers.
- Run the gates and plants at lattice 32 (arm D, arm C) and at `t <= 32` (arms A, B; `t <= 64` for G-NORM); then the staked reads; then the results record with every branch that fired.

## 14. Changes from V1

Each change, and why. No prediction was dropped or downgraded. A window moved only where its derivation changed, and the line says so.

| where | V1 | V2 | why |
|---|---|---|---|
| section 1 | two sentences on the world's Bell tests; "the walk's own states" | removed; arm A is a singlet placed by hand, tests transport and the read | the scope excludes laboratory Bell tests; review F9 |
| section 3 | protocol B read at the origin at frame 0 | B-IN (kept, for PC-5) and B-OUT (read at `t_r` in `{4, 8, 16}` on a spread walker); the gate counts occupied cells outside the cone | B4: the V1 gate compared zero with zero |
| section 3, A7, G-TAIL | the `P` sector's tail only | both sectors; drive axis fixed to 3; per-cell and cumulative far changes defined | B1: the `Q` tail reaches the right-hand cells; `n_3^2 = 0.25` holds only for axis 3 |
| section 3, A8, G-ARRIVE, PC-7 | `g_B = 16`, `ceil(32/3 + 20) = 31` | `g_B = 17`, `33/3 + 20 = 31`, `x_B` at half-cell 274; integer trace; G-ARRIVE restated per row | B2: at `g_B = 16` the site is never on `x_B` at a beat boundary and non-zero amplitude is not reachability when the rotations are the identity |
| PC-5 | spinor `(0.5, 0.866 i)`, limit `0.5345`, window `[0.45, 0.60]`, norm undefined | real spinor, limit `0.3852`, L1 over cells of the total density, window `[0.36, 0.44]` | B3: the window moved because the derivation changed (the spinor and the integral `1.1193 -> 1.11977`) |
| PC-6 (a) | ratio of far weight changes `[1.9, 2.2]` from one sector | per cell `[5.1, 6.9]` and cumulative `[2.9, 3.9]`, from both sectors (`6.02`, `3.39` at zero transverse momentum) | B1: the window moved because the derivation changed; (b) keeps `[3.5, 4.1]`, with its arithmetic restated per cell (`3.90`) |
| gates | G-B1IN `5e-16` against a five-figure literal; G-CLOSED against literals; G-CTRL-P "`S_cond = 2` for every pair"; G-DET `K` route at the edge; G-HB, G-WORD `1e-15`; G-TAIL `1e-13`; G-SINGLE bar column | compare with formulas in `f64`; G-B1IN `2e-15`; G-CTRL-P `C = 0`, `S_free = 2`, `S_plane <= 2`; G-DET edge pairs by the `M` route; `1e-12`; G-TAIL relative `1e-12 |w|`; G-SINGLE bit equality and `1e-13` | B5: each was red on correct code; bars re-derived |
| family F3 | absent | added in sections 3, 4 (A4d), 5, 7 (A-F3), 8 | B6: with the read axis fixed and settings free the maximally entangled pair gives `2 sqrt(1 + e^4)`, above 2 at every finite `h`; `ln 2 / 4` is F1's threshold |
| A4(a) | lower bound `2 sqrt 2 C e^2` | `2 C e^2` | the plane block can be `(C, 0)`; off-point counterexample |
| section 5 | `2/e^2 = 2.08168`; `C > 0.2890`, `0.7359`; `h = 0.0925`; `Delta = 1.2402e-3`; `C > 0.7014` | `2.08162`; `0.2886`, `0.7360`; `0.0923`; `1.2401e-3`; `0.7013`; third block case `(C, 0)` | F1 arithmetic |
| PC-3 | window `[0.0204, 0.1733]` | `(0.0200, 0.1733]`, labelled a check; the branch CROSS-LOW is the bet | the lower edge is the banked `h` by construction (`S_plane = 2.08162` gives `0.0200`); F6 |
| PC-2, PC-4 | "63 or fewer", "63 and 33" pairs | 32 and 17 unordered (64 and 34 ordered) | F2 |
| PC-4 | derivation by "draws from one distribution" | derivation replaced; claim unchanged | the argument that the best `S_plane` does not fall with `d/t` is not supported (F7) |
| PC-1 | edge `0.30` "the `t = 3` value less `0.0078`" | edge kept; text says the edges bracket the `t = 3, 4` values and are not derived | F5; held for the lead (below) |
| gates, plants | 26 gates stated as 25; plants 10 and 17 convicted by gates that cannot | 27 gates (G-REDUCED added; G-GHZ renamed G-COPY); plant 10 by G-CLOSED only; plant 17 by G-B1IN and G-REDUCED; plants 21 to 24 added | F3, F4, B1, B2, B4, B6 |
| section 7, "what each branch opens" | "SIG-ALL: a signal"; "SLAB-EXACT: signals at its front" | restricted to walk N of DRIFT-1; the slab's own hard cone of two cells per frame | F9 |
| A11, D-PAT, PC-8 | "GHZ-type" | "copy content"; D-PAT a gate in effect | N4 |
| section 11 | `S_tern` never above 2 | for `t >= 1`; a sentence on the one-walker contextuality test | F8, N6 |

**Held for the lead (a reviewer reading that would move or weaken a prediction; not applied).**
1. PC-3's branch CROSS-LOW and PC-4 (SEP-HOLD): the reviewer's off-coin runs read CROSS-MID in all ten rows and SEP-HOLD in one of ten. Both are kept as staked; their derivations are stated honestly. Decision: keep, or restate as the reviewer's readings.
2. PC-1's lower edge `0.30` sits on the reviewer's interpolated value (`0.29` to `0.30`). Kept. The alternative is `0.25`.
3. Ruling 7 (D2 kept as a check, D-PAT a gate): applied; PC-8 is a check either way.

**Not run.** No review check was run at the staked coin `a = 0.9`; the reviewer's off-coin readings and the formula evaluations at `a = 0.9` are disclosed at the head of this document.
