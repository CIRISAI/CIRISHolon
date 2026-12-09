# BELL-1 stake: how non-local is the walk, in correlation and in reach?

DRAFT V1, not frozen. Written without running any program. Every value marked (arith) is the author's hand arithmetic on a stated formula or on the walk's recurrence; the instrument re-derives each and a gate compares it at the stated bar. A (arith) value is a Part A check, not a prediction. Part C holds the blind predictions.

**Scope.** A model computation on the engine's walk. It says nothing about any sample of material, and nothing about any laboratory Bell test. Arm C is a statement about the driven walk of DRIFT-1 and the slab of DRIFT-2 and inherits their scope.

## 1. The question

Two senses of non-locality are kept apart.

1. **Correlation.** Content held only jointly by two or three places, with no signal. The world is strongly non-local in this sense: Bell tests reach the quantum bound `2 sqrt 2` on the CHSH expression and never exceed it.
2. **Reach.** A read or an operation at one place changes what is read at another place outside the cone. The world has never shown this.

The walk has a hard cone for every local operation (one cell per frame) and carries patterns held at one, two and three places. The stake asks what the walk says, with numbers:

- Arm A: the CHSH value `S` of the walk's own states under the walk's own reads, as a function of separation, frames and read strength.
- Arm B: whether a read at one place changes the statistics at another outside the cone (undriven walk), and by how much inside it.
- Arm C: the same under the DRIFT-1 drive, which has no cone, and across the DRIFT-2 doubled-hop slab, where signals cross at two cells per frame.
- Arm D: the third structure: what two places hold and what three hold together.

## 2. What the code allows (read before writing the definitions)

**Finding printed first.** In the held-pattern record (`HELD_READS1B_RESULTS.md`, `held_reads.rs`) a "place" is a place in the beat: one of the 15 sub-steps of the three-frame cycle, counted `p = 0..15`, at which a read of the carried spinor Bloch vector leaves a momentum mode alone (`free_along`, `sin_theta < 1e-9`). A "pattern" is one momentum mode `k` of the 32-lattice. The 36, 60 and 12 patterns held at one, two and three places are modes whose beat axis is parallel to the read axis at one, two or three sub-steps of the same beat. They are not objects at two or three cells. The two places of one pattern are two times in one cycle of one mode; they are not two parties at a spacelike separation, and no local operation at one of them is a spatial operation. So the 60 cannot serve as two parties, and arm A(i) as briefed (two places as two parties) is not buildable on them. The 108 enter this stake where they are what they are: arm D (their place sets) and arm C (the transverse momenta of the three packet patterns of DRIFT-1).

**What the engine can apply at one place.**

- On the position walk (`walk.rs`, coin then shift, `COIN_A = 0.9`, 601 cells, exact until the cone reaches the edge at frame 300): an on-site unitary on the two chirality amplitudes of a cell, and the density `[|r|^2, |l|^2]` at a cell (`Walk::density`). These two give a spin read along any axis at a cell.
- The banked read operator `E(e, 0; n)` on a Bloch vector (`READ1_STAKE.md` section 2): `E = e I + (1 - e) n n^T`, Kraus `K0 = sqrt((1 + e)/2) I`, `K1 = sqrt((1 - e)/2) sigma_n`, self-adjoint, trace preserving, unital. The engine applies it to the spinor's own Bloch vector (R3, `held_reads.rs` `persists`). Applied to a walker's chirality at a cell it is the Kraus pair `K0' = Pi_notx + sqrt((1 + e)/2) Pi_x`, `K1' = sqrt((1 - e)/2) sigma_n Pi_x`, with `Pi_x` the projector on the cell. It is trace preserving and block diagonal in position.
- The DRIFT line walker (`drift2/line.rs`, DRIFT-1's `Walker` is its referee): a chain of half-cells with two spin components, conditional hops in the `sigma_a` sector basis, on-site rotations for the transverse axes, the extra operator `X` of the drive, and the slab permutations (`drift2/slab.rs`).

**What the engine cannot apply.** A local mixing of "walker here" with "no walker here". The walk is a single-particle linear map; no operation at one cell moves amplitude between particle-number sectors. The standard convention for a single excitation shared between two places (Tan, Walls, Collett; Hardy) needs a local reference mode with a fixed phase at each party, which is a second particle. The engine can represent it only as an added walker. So:

- **A(i)** is built as the single-walker arm with the reads the engine has. Its outcome is fixed by a theorem (A5): the ternary CHSH value is exactly 0 and the Clauser-Horne value is `-(p_A + p_B)`, never positive. It is staked as a control with teeth, not as a source of violation.
- **A(ii)** is the headline: two walkers prepared in a joint spin state by a local source at one site and walked apart for `t` frames. Each walker is one copy of the position walk. The two do not interact. This is buildable and is the only arm that can show a violation.

Both are staked. The reference-mode form of A(i) is not staked (not decided 2).

## 3. Definitions

**The walk.** `walk.rs`: a cell holds `(r, l)`; one frame is the coin `C = [[a, b], [b, -a]]`, `a = 0.9`, `b = sqrt(1 - a^2) = 0.435890`, then the shift (`r` one cell right, `l` one cell left). `R = [[a, b], [0, 0]]` and `L = [[0, 0], [b, -a]]` are the two parts of one frame: the amplitude matrix at cell `x` after `t` frames, started at the origin with a spin vector, is `A_x^(t) s`, with `A_0^(0) = I` and `A_x^(t+1) = R A_(x-1)^(t) + L A_(x+1)^(t)`. `A_x^(t)` is a real 2x2 matrix, zero for `|x| > t`. All arms use frames `t <= 64`, far from the reset at 300.

**Source (A(ii)).** Both walkers at the origin at frame 0, spin state the singlet `(|r l> - |l r>)/sqrt 2`, state matrix `Psi = eps/sqrt 2`, `eps = [[0, 1], [-1, 0]]`. Walker 1 belongs to party A, walker 2 to party B. After `t` frames the amplitude with walker 1 at cell `x` and walker 2 at cell `y` is the spin state with matrix `M_xy = A_x eps A_y^T / sqrt 2`; its norm squared is `p_xy`, the probability that A finds its walker at `x` and B finds its walker at `y`.

**Parties and cells.** Party A looks at cell `x`, party B at cell `y`, announced before the run. Separation `d = |y - x|` in cells. Both walkers are at cells of the same parity, so `d` is even.

**Local read, setting `j` in {0, 1} of one party.** In order: (1) the click: the projector `Pi_x` on the party's cell; (2) the banked read `E(e; n0)` on the spin at that cell, `e = exp(-h)`, with `h` the party's total read width (`h = 0` is no read); (3) a projective spin measurement along `m_j`, a unit vector in the plane perpendicular to `n0`, outcome `+1` or `-1`. If the walker is not at the cell the outcome is `0` (no click). The outcome is ternary, `a in {-1, 0, +1}`. The click does not depend on `j`.

**Read axes `n0`.** The banked two: `chi_axis = (sin 60 deg, 0, cos 60 deg)` and the diagonal `(1, 1, 1)/sqrt 3` (`held_reads.rs` `chi_axis`, `read_axes`), taken as axes of the chirality Bloch vector with `sigma_z = |r><r| - |l><l|`. Both are staked.

**CHSH.** `S = <A_0 B_0> + <A_0 B_1> + <A_1 B_0> - <A_1 B_1>` with `<A_j B_k> = sum a b P(a, b | j, k)`. Three values:

- `S_tern`: the sum over all runs, no click counted as `0`.
- `S_cond`: the same conditioned on both clicks. `S_tern = p_xy S_cond` exactly, because the click is setting independent. `S_cond` is the headline, under the fair-sampling convention (both walkers found); `p_xy` and `S_tern` are printed beside it every time.
- `S_free`: the maximum of `S_cond` over all spin settings (any axes, no read), which is `2 sqrt(1 + C_xy^2)` (A3). It is printed beside `S_e`.

**Read strength ladder** (per party, total read width `h`, `e = exp(-h)`): `0` (control), `0.02` (banked, `HREAD`), `0.1`, `ln 2 / 4 = 0.173287` (the threshold of a maximally entangled pair, A4), `0.5`, `2 + 1/512 = 2.001953` (the banked schedule's total width at `T = 512`, `sum h_t = 2 + 1/T`), and `infinity` (`e = 0`, the projective read of `sigma_n0` with the outcome discarded). Two setting families:

- **F1, crossed:** settings in the plane perpendicular to `n0`. The read costs visibility.
- **F2, aligned:** the setting's own axis is the read axis, `n0 = m_j`. The read is then free (A4).

`S_e` is `S_cond` of F1 with both parties reading `h`. Rows where only one party reads are also printed.

**Pair sets.** Frames `t` in `{3, 8, 16, 32}`; `t = 2, 3, 4` also exact (section 5). All announced pairs `(x, y)` with `p_xy >= p_min = 1e-6`. Separation ladder `d` in `{0, 2, 4, 8, 16, 32}`; `d = 0` is the same cell (reference, not a separation). The table of `max over pairs at d` and the `p`-weighted mean over pairs at `d` are printed for every `(t, d, n0, h)`. A maximum over announced pairs is a table, not a single Bell test: each pair is a separate announced test, and the table says how many pairs there were.

**Protocol B (reach, undriven).** One walker (position walk), started at the origin, spin `(1, 0)`. Party A is the origin. At frame `t_r = 0` party A applies the banked read `E(e; chi_axis)` to the walker's chirality, `e = exp(-0.02)`, or does not. Party B is every cell `x_B`: its statistic is the density `[|r|^2, |l|^2]` at `x_B` at frame `t'`. `Delta(x_B, t') = p_read - p_noread`. Branch 1 of the read is `K1' psi = sqrt((1 - e)/2) sigma_n psi`, a walker at the origin with flipped spin; branch 0 is `K0' psi = sqrt((1 + e)/2) psi`. So `Delta = ((1 - e)/2)(p_{sigma_n psi} - p_psi)`, with `(1 - e)/2 = 0.0099006635`. A second version, B2, uses the two-walker state: party A reads walker 1 at `x_A` at frame `t_r`; party B's statistic is the reduced distribution of walker 2.

**Protocol C (reach, driven).** The line walker with the drive of DRIFT-1 on axis `a` (the multiplier `exp(-i beta lift(k_a))` after each sub-step on `a`, `beta = lambda z/2` cells for a sub-step of size `z` half-cells, real-space weights `w_n = sin(pi(beta - n))/(pi(beta - n))`), ring of 4096 half-cells, `lambda` in `{0.0125, 0.025, 0.05}`. Transverse half-cell momenta `(kh_b, kh_c)` from two sources: zero (the exact closed form of A7) and the three packet patterns of DRIFT-1 (first non-edge pattern of period 3, of period 6, of the three-place class, as selected in `drift.rs`). One walker delta at cell 0, the spin the `+` sector state of `sigma_a` (`|P>`). Party A reads at frame 0 with `E(e; chi_axis)`, `e = exp(-0.02)`. Party B is cell `x_B` at beat `t_b`. The undriven cone after `t_b` beats is `3 t_b` cells (one cell per frame). The far cells are `x_B = 3 t_b + d`, `d` in `{2, 5, 10, 20}` cells, to the right (the `+` sector's side), and their mirror to the left. The same protocol on the undriven walker is the control: exactly zero there.

**Protocol C-slab.** The undriven line walker (`lambda = 0`) with the doubled-hop slab S2 (`slab.rs`, plain wall rule) of width `W = 120` cells, party A `g_A = 16` cells left of the entry wall, party B `g_B = 16` cells right of the exit wall, ring 4096 half-cells, transverse momentum zero and, as a second row, the period-3 packet pattern's. Party A reads at frame 0 as in protocol C. The front of the slab is 6 cells per beat inside, 3 outside.

**Arm D carriers.** D1: the 16 words of FRAME-SIXTEEN-1 section S2 (five signs `w_1, w_2, s_1, s_2, s_3` of even parity), uniform. D2: for each of the 12 patterns held at three places `p_1 < p_2 < p_3`, the three-bit variable `(x_1, x_2, x_3)` with `x_j = sign(r(p_j) . n)` times `s`, where `r(p_j)` is the beat's Bloch axis at `p_j` (`beat_from`, `bloch_axis`), `n` the diagonal read axis, and `s = +-1` the eigenstate sign of a mode prepared in the maximally mixed state of the spinor, uniform. The held condition makes `r(p_j)` parallel or antiparallel to `n` at the three places, so each `x_j` is `s` times a fixed sign.

## 4. Part A: theorems (each gated numerically before any read; none is predicted)

**A1 (Tsirelson, for the operators used).** Let `A, A', B, B'` be operators of norm at most 1 acting on a state vector `psi` (the local reads and readouts of the walk: `E` followed by `sigma_m` has Heisenberg form `sigma_{m'}` with `|m'| <= 1`, and the click projector has norm 1). Then `|<A(B + B') + A'(B - B')>| <= 2 sqrt 2`.
*Proof.* `|<psi|A(B + B')|psi>| <= ||A^dagger psi|| ||(B + B')psi|| <= ||(B + B')psi||`, and the same with `A'` and `B - B'`. The sum is at most `||(B + B')psi|| + ||(B - B')psi|| <= sqrt 2 sqrt(||(B + B')psi||^2 + ||(B - B')psi||^2)`. The parallelogram law gives `||(B + B')psi||^2 + ||(B - B')psi||^2 = 2||B psi||^2 + 2||B' psi||^2 <= 4`. So the bound is `sqrt 2 x 2 = 2 sqrt 2`. QED. The proof uses no commutation; the two parties commute because they act on different walkers. Gate G-TSIR over every printed row.

**A2 (product states, `S <= 2`).** If the state is a product across the two parties, `<A_j B_k> = a_j b_k` with `|a_j|, |b_k| <= 1`, and `S = a_0(b_0 + b_1) + a_1(b_0 - b_1) <= |b_0 + b_1| + |b_0 - b_1| = 2 max(|b_0|, |b_1|) <= 2`. A mixture of products is a convex combination, so also `S <= 2`. QED. Gate G-CTRL-P (equality to the bar for a deterministic product state, section 8).

**A3 (what the unitary walk does to `S` between source and read).**
(i) The walk is `U x U` on the two walkers, a local unitary on each party's whole space (position and spin). The maximum of `S` over all dichotomic observables of the two parties is invariant under local unitaries, so it is `2 sqrt 2` at every `t`: the singlet source is maximally entangled and stays so. The walk adds and removes no correlation in this sense.
(ii) The read of section 3 is not a free choice of observable on the whole space: it starts with the click. The click is a local filter on the spin: given the walker is at `x`, the spin is `A_x s`, not a rotation of `s`. The state of the two spins given both clicks is `M_xy / sqrt(p_xy)`. For any 2x2 matrix `A`, `A eps A^T = det(A) eps` (direct expansion). With `A_y` invertible, `eps A_y^T = det(A_y) A_y^(-1) eps`, so `M_xy = det(A_y) K eps / sqrt 2` with the relative filter `K = A_x A_y^(-1)`. The concurrence of the pair state is `C_xy = 2|det K| / ||K||_F^2 = 2 kappa_1 kappa_2/(kappa_1^2 + kappa_2^2)`, with `kappa_1 >= kappa_2` the singular values of `K`; the probability is `p_xy = det(A_y)^2 ||K||_F^2 / 2`. If `A_x` or `A_y` has rank 1, `C_xy = 0`.
(iii) The maximum over all spin settings of `S_cond` for a pure two-qubit state of concurrence `C` is `S_free = 2 sqrt(1 + C^2)` (Horodecki; the correlation tensor of a pure state has singular values `(1, C, C)`).
So the walk changes `S_cond` only through the filters `A_x`, and a separation changes it only through `K`. Gates G-DET, G-S.

**A4 (the banked read as a setting, and the visibility it leaves).** `E(e, 0; n)` is self-adjoint, so on observables `E^dagger(sigma_m) = e sigma_m + (1 - e)(m . n) sigma_n = sigma_{m'}` with `m' = e m_perp + m_par` (`m_perp` the part of `m` perpendicular to `n`, `m_par` the part along it). Three consequences:
(a) F1: for `m` perpendicular to `n0` the effective observable has length `e`. With both parties reading, `S_e = e^2 x 2 sqrt(s_1^2 + s_2^2)` where `s_1 >= s_2` are the singular values of the 2x2 block `T_perp` of the correlation tensor in the plane perpendicular to `n0` (the plane Horodecki maximum of unit settings, scaled by the two lengths). Hence `S_e <= e^2 S_free <= 2 sqrt 2 e^2`, with equality when the block holds the two largest singular values `(1, C)` of the correlation tensor; when it holds `(C, C)` the value is `2 sqrt 2 C e^2`. In every case `2 sqrt 2 C e^2 <= S_e <= 2 e^2 sqrt(1 + C^2)`.
(b) One party reads: `S_e = 2 sqrt(s_1^2 + s_2^2) e`.
(c) F2: with `n0 = m_j` the observable is unchanged, `E^dagger(sigma_m) = sigma_m`. The aligned read is free at every strength, including the projective `e = 0`: `S` does not depend on `h`.
For a maximally entangled pair (`C = 1`, `T_perp` with `s_1 = s_2 = 1`): `S_e = 2 sqrt 2 e^2 = 2 sqrt 2 exp(-2h)`, which exceeds 2 exactly when `h < ln 2 / 4 = 0.173287`. Gates G-VIS, G-ALIGN.

**A5 (a single walker held at two places shows no violation under any read the engine has).** Take one walker in any state and parties at cells `x_A != x_B` using reads of section 3 (click, `E`, spin measurement). Then `Pi_(x_A) Pi_(x_B) = 0`, so the outcomes `a, b` are never both non-zero: `P(a != 0, b != 0) = 0`, `<A_j B_k> = 0` for every setting, `S_tern = 0`. The Clauser-Horne expression with `p(++|jk) = 0` is `-(p_A(+|j) + p_B(+|k)) <= 0`: no violation, and strictly negative unless both parties never see a `+`. The coherence between `|x_A>` and `|x_B>` never enters any probability, because every local operation is block diagonal in occupation. QED. Gate G-SINGLE. This is the code's answer to a single excitation shared by two places: in the reads available, the statistics are those of a mixture.

**A6 (the cone, hard, for every operation of the undriven walk).** `A_x^(t) = 0` exactly for `|x| > t`. Any on-site operation, the click and the read `E` included, leaves the support radius at `t` cells (DRIFT-2 A1 and its proof: block-diagonal operators cannot enlarge a support; the shift moves by one cell). Consequently, for protocol B with `|x_B - x_A| > t' - t_r`, the two runs read and no-read are computed from bit-identical operands at `x_B`, so `Delta(x_B, t') = 0` exactly, not to a tolerance: floating-point operations on identical operands give identical results. Gate G-B1ZERO (bar: bit equality).

**A6b (no signalling between the two walkers, at every separation and every time).** Party A's operation `E` acts on walker 1 only. The reduced distribution of walker 2 is `Tr_1 |Psi><Psi|`, and `Tr_1[(K_i (x) 1) rho (K_i^dagger (x) 1)]` summed over `i` equals `Tr_1 rho` because `sum K_i^dagger K_i = 1`. So `Delta` for the far walker is `0` at every `x_A`, `x_B`, `t_r`, `t'`, inside or outside any cone. In floating point the equality holds to the rounding of a sum of `4(2t + 1)` squares, `4(2t + 1) x 8u = 2.3e-13` at `t = 32` (`u = 1.1e-16`); bar `3e-13`. Gate G-B2.

**A7 (the driven tail, zero transverse momentum).** With `kh_b = kh_c = 0` every sub-step on `b`, `c` is the identity, the `+` and `-` sectors of `sigma_a` never mix, and the `+` sector is a rigid translation of `3` cells per beat. The multipliers `exp(-i beta_s lift(k))` of one beat compose to `exp(-i 3 lambda lift(k))` exactly. So after `t_b` beats the `+` sector's amplitude at cell `3 t_b + n` is `w_n(beta_t)` with `beta_t = 3 lambda t_b` and `w_n(beta) = sin(pi(beta - n))/(pi(beta - n))`, on the ring the transform of `exp(-i beta_t lift)`. The weight at or beyond `n >= d` is `sin^2(pi beta_t)/pi^2 psi'(d - beta_t)` on the infinite row (`psi'` the trigamma function: `sum_{j >= 0} 1/(x + j)^2`); the two-sided weight beyond `d` is `sin^2(pi beta_t)/pi^2 [psi'(d - beta_t) + psi'(d + beta_t)]`, which tends to `2 sin^2(pi beta_t)/(pi^2 d)` as `d` grows (the tail weight of the hop, `2 sin^2(pi beta)/(pi^2 m)` at distance `m`). The undriven walker has exactly zero there. The read branch `K1'` flips the `sigma_a` sector content: for `chi_axis` with `a` the third axis, `|<P|sigma_n|P>|^2`-type weights give `pi_P(sigma_n |P>) = n_3^2 = 0.25`, so `Delta(3 t_b + n) = ((1 - e)/2)(0.25 - 1) w_n(beta_t)^2 = -0.0074255 w_n(beta_t)^2` on the `+` side, and the opposite sign on the left from the `-` sector. Gate G-TAIL (closed form against the run, bar section 8).

**A8 (the slab's front, zero transverse momentum).** In the S2 slab the `+` sector moves `6` cells per beat; outside, `3`. The hard front after `n` beats is the piecewise-linear function of the sub-step list (DRIFT-2 A1, A6), and the first beat at which `x_B` carries non-zero amplitude is the first beat at which the reachability set of the same sub-step permutations contains `x_B`. The closed form for the geometry of section 3 is `n_arr = ceil((g_A + g_B)/3 + W/6) = ceil(32/3 + 20) = ceil(30.667) = 31`. At zero transverse momentum the `+` sector is a single site per sector, so the whole weight lands on `x_B` at the arrival beat and `Delta = ((1 - e)/2)(0.25 - 1) = -0.0074255` exactly there (arith: `0.0099006635 x -0.75 = -0.00742550`), and `Delta = 0` exactly at every earlier beat. Gates G-SLAB, G-ARRIVE.

**A9 (the third, three bits).** The parity state on three bits, the third the XOR of the first two, has all three pair marginals uniform, `S_pairwise = 0` and `S_total = ln 2` (CIRISOntology `Core/Third.lean`: `parity_corr_eq_one`, `parity_pair_independent_12`, `parity_pair_independent_13`, `parity_pair_independent_23`, `pairwise_blind_to_parity`, `third_sees_parity`). For every probability state on three binary slots the whole-only share is at most `ln 2` (`ThirdCap.lean`: `share_le_log_two`; the general form `share_le_log_card_third`; the attained maximum `share_max_eq_log_two`). Cited, not copied.

**A10 (the word, five bits).** The sixteen even-parity words on five bits: every four of the five bits are independent and uniform (the fifth is the parity of the other four), so every proper subset of bits has multi-information `0`, and the five together have `5 ln 2 - 4 ln 2 = ln 2`. For every one of the `S(5, 3) = 25` groupings of the five bits into three non-empty slots, any two slots omit at least one bit, so their joint is uniform on their alphabet; the maximum-entropy state with those three pair marginals is the uniform state, `H = 5 ln 2`, against `H(p) = 4 ln 2`, so `share = ln 2` exactly at every grouping. The grouped alphabets are not binary, so `share_le_log_card_third` caps the share at `ln` of the third slot's alphabet size, which is at least `ln 2`. Gates G-WORD, G-HB.

**A11 (the held patterns hold GHZ-type content, not the third).** In D2 the three bits satisfy `x_j = sigma_j s` with fixed signs `sigma_j`: each pair is perfectly correlated, `I(x_i; x_j) = ln 2`, the three together `S_total = 3 ln 2 - ln 2 = 2 ln 2`, and the maximum-entropy state with the three pair marginals is the state itself (the pair marginals fix the whole), so `share = 0`. A pair sees all of it. Gate G-GHZ.

**A12 (same cell, C = 1).** From A3(ii), `A eps A^T = det(A) eps`: two walkers at the same cell are in the singlet for every cell and every `t` with `det A_x != 0`, `p_xx = det(A_x)^2`, `S_free = 2 sqrt 2`. At even `t` the origin cell is conformal: `A_x^(t)` and `A_(-x)^(t)` are related by `A_(-x) = (-1)^t J A_x J^(-1)`, `J = [[0, -1], [1, 0]]` (proof: `J C J^(-1) = -C`, `J P_R J^(-1) = P_L`, `J P_L J^(-1) = P_R`, so `J R J^(-1) = -L`, `J L J^(-1) = -R`), so at `x = 0` and even `t`, `A_0` commutes with `J` and has the form `c I + d J`, a scaled rotation. For a mirror pair `(x, -x)`: `C = 2 sigma_1^2 sigma_2^2/(sigma_1^4 + sigma_2^4)` with `sigma_1, sigma_2` the singular values of `A_x`, and `p = (sigma_1^4 + sigma_2^4)/2`. Gate G-MIRROR.

## 5. Part A values (arith; the instrument re-derives each; a gate compares)

`a = 0.9`, `a^2 = 0.81`, `b^2 = 0.19`, `ab = 0.392301`, `u = 1.1e-16`.

**Exact amplitude matrices.** `A_1^(1) = R`, `A_(-1)^(1) = L`. `A_2^(2) = a R`, `A_(-2)^(2) = -a L`, `A_0^(2) = b [[b, -a], [a, b]]` (a scaled rotation, `det = b^2 = 0.19`). `A_1^(3) = [[2ab^2, b(b^2 - a^2)], [a^2 b, ab^2]] = [[0.342, -0.270252], [0.353071, 0.171]]`, `det = a^2 b^2 = 0.1539`. `A_0^(4) = [[P, -Q], [Q, P]]` with `P = b^2(b^2 - 2a^2)`, `Q = ab(2b^2 - a^2)`, `det = P^2 + Q^2 = 0.102277`. `A_2^(4) = [[3a^2 b^2, ab(2b^2 - a^2)], [a^3 b, a^2 b^2]]`, `det = a^4 b^2 = 0.124659`. Cells at the cone edge, `|x| = t`, have rank 1.

| quantity | value |
|---|---|
| `t = 2`, cells `(0, 0)`: `C`, `S_free`, `p` | `1`, `2 sqrt 2 = 2.828427`, `b^4 = 0.0361` |
| `t = 3`, cells `(-1, +1)` (`d = 2`): `C`, `S_free`, `p` | `0.66816`, `2.40536`, `0.035448` |
| `t = 3`, cells at `+-3` against any cell: `C`, `S_free` | `0`, `2` |
| `sum_x |det A_x|` at `t = 2, 3, 4` | `0.19`, `0.3078`, `0.351595` (the `p`-weighted mean concurrence over all cell pairs is its square: `0.0361, 0.09474, 0.12362`) |
| `S_e` of a `C = 1` pair, both parties reading `h` (`2 sqrt 2 e^2`) | `h = 0`: `2.82843`; `0.02`: `2.71752`; `0.1`: `2.31572`; `0.173287`: `2.00000`; `0.5`: `1.04052`; `2.001953`: `0.05160`; projective: `0` |
| one party reads `h = 0.02` (`2 sqrt 2 e`) | `2.77242` |
| threshold on `S_plane` for a violation at the banked strength | `S_plane > 2/e^2 = 2.08168`, i.e. `C > 0.2890` if the block holds `(1, C)`, `C > 0.7359` if it holds `(C, C)` |
| `S_plane` to cross `2` at `h = 0.1` | `2 e^(0.2) = 2.44281` (`C > 0.7014` for `(1, C)`) |
| `h` at which a pair with `S_plane = s` crosses `2` | `h = (1/2) ln(s/2)`: `s = 2.40536` gives `0.0925` |
| protocol B, `t' = 1`, `x_B = +1`, `-1` | `Delta = 0.0099006635 x (0.684742 - 0.81) = -1.2402e-3`, and `+1.2402e-3` (arith; the two sum to `0`) |
| protocol B, `t' = 1`, `|x_B| >= 2` | exactly `0` (A6) |
| protocol B, `||Delta||_1` upper bound at every `t'` | `1 - e = 0.0198013` (from `Delta = ((1 - e)/2)(p_1 - p_psi)` and `||p_1 - p_psi||_1 <= 2`) |
| protocol C, A7, `lambda = 0.05`, `t_b = 1`, `beta_t = 0.15`: two-sided weight beyond `d` cells (infinite row) | `0.0208827 [psi'(d - 0.15) + psi'(d + 0.15)]`; one side at `d = 10`: `0.0208827 x 0.106851 = 2.231e-3` |
| `sin(pi x 0.15)^2/pi^2` | `0.206107/9.869604 = 0.0208827` |
| protocol C, `Delta` at `x_B = 3 + 1` (`n = 1`), `lambda = 0.05`, `t_b = 1` | `-0.0074255 x w_1^2`, `w_1 = 0.170011`, `w_1^2 = 0.028904`: `-2.146e-4` (arith) |
| A8 arrival | `n_arr = 31`; `Delta = -0.0074255` at beat 31, `0` at beats `1..30` |

## 6. Part C: blind predictions, each individually

Each states the number, the window, the arithmetic that gives the window, and why the definitions do not decide it. Checks decided by Part A are in section 5 and are gates.

**PC-1 (the bulk concurrence of the walk).** `W(t) = sum_x |det A_x^(t)|`, the `p`-weighted mean concurrence over all cell pairs being `W^2` (from `C_xy p_xy = |det A_x||det A_y|`, so `sum_xy p_xy C_xy = W^2`). Prediction: `W(16)` and `W(32)` lie in `[0.30, 0.60]`.
- Arithmetic: `W(2) = 0.19`, `W(3) = 0.3078`, `W(4) = 0.351595`; `|det A| <= ||A||_F^2/2` and `sum_x ||A_x||_F^2 = 2`, so `W <= 1`. In the bulk each `A_x` is a sum of two rank-one terms from two stationary momenta; the determinant of such a sum is a product of the two coefficients and has no phase oscillation, so `W` converges (it does not oscillate like `||A_x||`). The lower edge `0.30` is the `t = 3` value less `0.0078`; the upper edge `0.60` is below the bound `1` by the factor 5/3.
- Why open: the bulk integral of the product of the two stationary-point coefficients was not computed by anyone.

**PC-2 (violation at separation, at the banked strength).** At `t = 32`, for each `n0`, there is at least one announced pair with `d >= 8`, `p_xy >= 1e-6` and `S_e(h = 0.02) > 2`. Equivalently the best such pair has `S_plane > 2.08168`.
- Arithmetic: a pair at `d = 2`, `t = 3` already has `S_free = 2.40536` (`C = 0.668`); the condition for `d >= 8` is `C > 0.289` if the plane block holds `(1, C)` and `C > 0.736` if it holds `(C, C)`; `C = 2 kappa_1 kappa_2/(kappa_1^2 + kappa_2^2) > 0.289` is a condition number of `K` below `6.8` and `C > 0.736` is below `2.2` (solve `c + 1/c = 2/C`: `6.92` gives `c = 6.77`; `2.717` gives `c = 2.19`). Among the 63 or fewer announced pairs at each `d` some `K` is that well conditioned.
- Why open: nobody computed `K` for the cells of the bulk; the plane block's singular values depend on the axes `n0`.

**PC-3 (how far the violation survives in `h`).** At `t = 32`, the best pair with `d >= 8` at each `n0` crosses `S_e = 2` at an `h` in `[0.0204, 0.1733]`, and the ladder branch is CROSS-LOW (violation at `h = 0.02`, none at `h = 0.1`) if the best `S_plane < 2.44281`.
- Arithmetic: `h = (1/2) ln(S_plane/2)`; `S_plane = 2.0817` gives `0.0204`; the maximally entangled value `2.828` gives `0.1733`; `S_plane = 2.44281` gives `0.1`. The `t = 3` mirror pair `2.405` gives `0.0925`; the prediction CROSS-LOW rests on the bulk pairs being no better than that.
- Why open: PC-2's number for the best pair.

**PC-4 (separation does not kill it).** At `t = 32` and the banked strength, `E(d) = max over pairs at separation d of (S_e - 2)^+` satisfies `E(32) >= 0.5 E(2)`.
- Arithmetic: `E(d)` is the maximum over `(t - d/2 + 1)` announced pairs, `63` at `d = 2` and `33` at `d = 32`. The spin correlation is carried by the singlet and the filters `A_x`; no factor in `C_xy` or `S_e` depends on `d` except through the two cells' filters. The maximum of `33` draws sits no lower than half of the maximum of `63` draws of the same bulk distribution of `K`, with the cone-edge pairs (zero `C`) a larger share of the pairs at large `d`.
- Why open: the distribution of `C_xy` over cell pairs is not known; edge pairs enter.

**PC-5 (the reach of a read, inside the cone).** Protocol B at `t' = 32` (`t' - t_r = 32`): `||Delta||_1/(1 - e)` lies in `[0.45, 0.60]`.
- Arithmetic: `Delta = ((1 - e)/2)(p_1 - p_psi)` and `||Delta||_1 = ((1 - e)/2)||p_1 - p_psi||_1`. For `chi_axis`, `sigma_n psi = (0.5, 0.866 i)` has `|alpha|^2 - |beta|^2 = -0.5` and `Re(alpha beta^*) = 0`. Konno's limit law for the real coin: the density of the position over `t` is `f(v) = (b/pi) / ((1 - v^2) sqrt(a^2 - v^2)) [1 - (|alpha|^2 - |beta|^2 + 2(b/a) Re(alpha beta^*)) v]` on `|v| < a`. For `psi = (1, 0)` the bracket is `1 - v`; for `sigma_n psi` it is `1 + 0.5 v`. So `p_1 - p_psi = 1.5 v f_0(v)` with `f_0` the base density, and `||p_1 - p_psi||_1 = 1.5 integral |v| f_0 dv`. `integral |v| f_0 dv = (2/pi) arctan(a/b) = (2/pi)(1.1193) = 0.7126` (substitute `u = v^2`, then `w = sqrt(a^2 - u)`; at `a = 1/sqrt 2` it gives `1/2`, the Hadamard value). So the limit is `||p_1 - p_psi||_1 = 1.0689` and `||Delta||_1/(1 - e) = 1.0689/2 = 0.5345`. The window is the limit `+-` `0.085` for the `O(1/t)` finite-frame correction and the oscillation of the density at `t = 32`.
- Why open: the finite-frame L1 distance of the oscillating density is not given by the limit law.

**PC-6 (the reach of the drive: scaling, at the packet patterns).** Protocol C at the three packet patterns, `t_b = 1`: (a) the ratio of the far weight change at `d = 10` to that at `d = 20` lies in `[1.9, 2.2]`; (b) the ratio at `d = 10` between `lambda = 0.05` and `0.025` lies in `[3.5, 4.1]`.
- Arithmetic: far weight `~ sin^2(pi beta)/pi^2 psi'(d - beta)`; (a) `psi'(9.85)/psi'(19.85) = 0.106851/0.051668 = 2.068`; (b) `[sin(0.15 pi)/sin(0.075 pi)]^2 x [psi'(9.85)/psi'(9.925)] = 3.7822 x 1.0080 = 3.812`; the first-order sum of single sub-step tails gives `3.99` (`S_beta(0.05)/S_beta(0.025) = 0.470270/0.235499`, squared), the exact composition `3.78`; the window spans both.
- Why open: at nonzero transverse momentum the sectors mix between sub-steps and the change depends on the pattern; only the zero-transverse case is closed (A7).

**PC-7 (the slab's front).** Protocol C-slab: SLAB-EXACT, the first beat with non-zero far amplitude and non-zero `Delta` at `x_B` is `31`, for both transverse rows.
- Arithmetic: A8's `ceil(32/3 + 120/6) = 31`; the fractional beat `0.667` of the approach and the wall's entry at a sub-step boundary can move the first arrival by one beat; the prediction is that no such shift appears.
- Why open: the discrete sub-step schedule at the wall was not traced by hand.

**PC-8 (the third in the held patterns).** All 12 patterns held at three places give GHZ-type content (A11): pair `I = ln 2`, `S_total = 2 ln 2`, `share = 0`. This is decided by the carrier of D2; it is a check (G-GHZ), listed so that the line D has its predicted branch.

## 7. Branches (every line a total partition: exactly one branch fires)

Each line is evaluated per `n0` where `n0` enters (two BRANCH lines), at the staked points of section 3. `bar_S = 1e-9`, `p_min = 1e-6` (section 8).

**Line A-VIOL.** `d_max` is the largest `d` at which some announced pair at `t = 32` has `S_e(h = 0.02) > 2 + bar_S`.
- **VIOL-FAR:** `d_max >= 8`. **VIOL-NEAR:** `2 <= d_max < 8`. **VIOL-ZERO:** no pair with `d >= 2` violates (only `d = 0`, the same cell). PC-2 predicts VIOL-FAR.

**Line A-CROSS.** For the best pair with `d >= 8` at `t = 32`: **CROSS-NONE:** `S_e(0.02) <= 2 + bar_S`. **CROSS-LOW:** `S_e(0.02) > 2 + bar_S` and `S_e(0.1) <= 2 + bar_S`. **CROSS-MID:** `S_e(0.1) > 2 + bar_S` and `S_e(0.173287) <= 2 + bar_S`. **CROSS-HIGH:** `S_e(0.173287) > 2 + bar_S`. (`S_e(0.173287) = S_plane/sqrt 2`, which exceeds 2 only for `S_plane > 2.828`, that is only for `C = 1`; CROSS-HIGH is listed so that the partition is total.) PC-3 predicts CROSS-LOW.

**Line A-SEP.** `E(d) = max over announced pairs at separation d of (S_e(0.02) - 2)^+`, `t = 32`. **SEP-ABSENT:** `E(2) = 0`. **SEP-HOLD:** `E(2) > 0` and `E(32) >= 0.5 E(2)`. **SEP-FALL:** `E(2) > 0` and `0 < E(32) < 0.5 E(2)`. **SEP-GONE:** `E(2) > 0` and `E(32) = 0`. PC-4 predicts SEP-HOLD.

**Line A-BULK.** `W(t)` at `t = 16` and `t = 32`: **BULK-MID:** both in `[0.30, 0.60]`. **BULK-LOW:** either below `0.30`. **BULK-HIGH:** either above `0.60`, none below `0.30`. (Where one is below and the other above, BULK-LOW fires.) PC-1 predicts BULK-MID.

**Line A-ALIGN.** `S` of family F2 at each `h` on the ladder against `h = 0`: **ALIGN-FREE:** equal to `1e-9` at every `h`, the projective included. **ALIGN-COST:** otherwise. (A4c makes ALIGN-FREE a theorem; the line is a gate in effect: ALIGN-COST is B0.)

**Line A-SINGLE.** G-SINGLE green and, for every announced single-walker pair, `S_tern = 0` to the bit and `J_CH = -(p_A + p_B)`: **SINGLE-NULL.** Otherwise B0.

**Line B-OUT.** The bit-identity of protocol B outside the cone at every `t'` of `{1, 2, 4, 8, 16, 32}`: **OUT-ZERO:** all bits equal. **OUT-LEAK:** otherwise (B0: the walk has a cone).

**Line B-IN.** `||Delta||_1/(1 - e)` at `t' = 32`. **IN-MET:** in `[0.45, 0.60]`. **IN-LOW:** below `0.45`. **IN-HIGH:** above `0.60`. PC-5 predicts IN-MET. Also printed: `Delta` at every cell inside the cone at `t' = 1, 2, 4`, the edge-cell values, and `||Delta||_1` against `1 - e`.

**Line B-PAIR.** Protocol B2 at every `(x_A, x_B, t_r, t')` on the staked grid: **PAIR-NS:** all `|Delta| <= 3e-13`. **PAIR-SIGNAL:** otherwise (B0).

**Line C-SIG.** For protocol C at each `lambda` and each of the four transverse rows, at each `d` of `{2, 5, 10, 20}`: the far change `|Delta_far(d)|` against the undriven control (exactly `0`). **SIG-ALL:** the driven change exceeds `1e-13` (the bar of G-TAIL) in every one of the `3 x 4 x 4 = 48` cells and the undriven control is exactly `0` in all. **SIG-SOME:** some cells exceed and some do not. **SIG-NONE:** none exceeds. SIG-ALL is expected.

**Line C-SCALE.** PC-6: **SCALE-MET:** (a) and (b) both in their windows at all three patterns. **SCALE-D:** (a) fails, (b) holds. **SCALE-L:** (b) fails, (a) holds. **SCALE-BOTH:** both fail.

**Line C-CLOSED.** G-TAIL green is required for the zero-transverse row; the printed zero-transverse far changes equal A7 to the bar.

**Line C-SLAB.** The first beat `n_first` at which `Delta` at `x_B` is non-zero, both transverse rows. **SLAB-EXACT:** `n_first = 31`. **SLAB-PLUS:** `n_first = 32`. **SLAB-MINUS:** `n_first = 30`. **SLAB-OTHER:** any other value, or the two rows disagree. And the reachability gate: `n_first` equals the reachability beat from the permutations (G-ARRIVE), bit for bit; failure is B0.

**Line D-WORD.** The five-bit word at all 25 groupings: **WORD-THIRD:** `share = ln 2` to `1e-12` at every grouping and every proper subset of bits has multi-information `0`. **WORD-OTHER:** otherwise (B0: the word table is wrong).

**Line D-PAT.** The 12 patterns of D2: **PAT-PAIRVISIBLE:** every pattern has `I(x_i; x_j) = ln 2` for the three pairs, `S_total = 2 ln 2`, `share < 1e-12`. **PAT-THIRD:** some pattern has pair `I < 1e-12` and `S_total > 0.5 ln 2`. **PAT-OTHER:** anything else. PC-8 predicts PAT-PAIRVISIBLE.

**B0.** Any gate red, or any plant not convicted by its named gate: instrument fault, nothing is read.

**A structure not listed.** An outcome that fits no line is recorded in the table, gets no label, and opens BELL-2.

**What each branch opens.** VIOL-FAR: BELL-2 stakes the same pair set against a drive (does the drive change `S` at separation) and the three-walker Mermin test (not decided 11). VIOL-ZERO: the walk's correlation is carried only at coincidence; BELL-2 reads why. SIG-ALL: the drive's reach is a signal at the closed-form size; DRIFT-2's wall and retrace arms read what removes it. SLAB-EXACT: the slab signals at its front, exactly, and the stake owes a read of the front against the wall's reflection. PAT-PAIRVISIBLE: the third lives in the words (arm D1) and is absent from the held patterns; the sum-lock of READ-1 A16 and the GHZ content of A11 are one kind.

## 8. Gates (any red: branch B0, nothing is read). Each with its bar, the derivation of the bar, and the plants that convict it

Rounding model: `u = 1.1e-16` per flop; one frame update of `A_x` is a 2x2 real product, 8 flops per entry, so the error of an entry after `t` frames is at most `8 u t` (linear worst case): `3.5e-15` at `t = 4`, `2.8e-14` at `t = 32`. Every gate prints `n_cases`; `n_cases = 0` is red, so no gate passes on zero reads.

| gate | statement | bar | derivation of the bar | plants |
|---|---|---|---|---|
| G-NORM | `sum_x ||A_x^(t)||_F^2 = 2` and `sum_xy p_xy = 1` for `t` in `{1..64}` | `2e-12` | `2 eps_A sum|entries|`: `sum |entries| <= sqrt(4 (2t + 1)) sqrt 2 = 22.8` at `t = 32`, `eps_A = 2.8e-14`: `1.3e-12` | 11, 20 |
| G-CONE | `A_x^(t) = 0` bit-exact for `|x| > t`; the shift never moves a cell by more than one | exact | amplitudes outside the cone are never written | 10 |
| G-CLOSED | `A_x^(t)` for `t <= 4` equals the matrices of section 5; `C`, `S_free`, `p` of the `t = 2, 3` pairs equal the section 5 values; `W(2), W(3), W(4)` equal `0.19, 0.3078, 0.351595` | `5e-15` on entries (`8 u t` at `t = 4` is `3.5e-15`); `1e-9` on `C`, `S`, `p` (G-S) | `8 u t`; for `C`, `S` the bar of G-S | 07, 08, 09 |
| G-JOINT | the cell-resolved spin state `A_x eps A_y^T/sqrt 2` equals the same read from the explicit joint evolution `U Psi U^T` on `(2(2t + 1))^2` amplitudes, at `t <= 16` | `1e-13` | the explicit evolution is two 2x2-per-cell steps per frame on each index: `4 x 8 u t = 7e-14` at `t = 16` | 08 |
| G-DET | `A eps A^T = det(A) eps` on every `A_x`, and `C_xx = 1`, `S_free = 2 sqrt 2` at every same-cell pair with `det != 0`; `C_xy = 2 kappa_1 kappa_2/(kappa_1^2 + kappa_2^2)` of `K = A_x A_y^(-1)` equals `C` from `2|det M|/||M||_F^2` | `1e-9` | `K` involves an inverse; condition number of `A_y` up to `1e3` at `p >= 1e-6`: `8 u t x 1e3 x 4 = 1e-10`, bar 10 times | 08, 09 |
| G-MIRROR | for mirror pairs `(x, -x)`: `C = 2 sigma_1^2 sigma_2^2/(sigma_1^4 + sigma_2^4)` and `A_(-x) = (-1)^t J A_x J^(-1)` | `1e-9` and `1e-13` | as G-DET; the relation is entrywise, `8 u t x 4` | 08, 10 |
| G-S | `S_free` and `S_e` by two routes: (a) `2 sqrt(1 + C^2)` from `C = 2|det M|/||M||_F^2` and `e^2 x 2 sqrt(s_1^2 + s_2^2)` from the closed form; (b) the correlation tensor `T` of the normalised state, its SVD, and the Kraus-evolved density matrix | `1e-9` for `p_xy >= 1e-6` | error of a `M` entry `<= 2 eps_A + 2u = 6e-14`; normalised by `sqrt(p) >= 1e-3`: `6e-11`; `T` is quadratic: `1.2e-10`; `S` sums 4 terms: `5e-10`; bar `1e-9` | 01, 02, 08, 15 |
| G-OPT | the closed-form optimal angles reach `S_e`; an independent search (720-angle scan, then golden-section refinement of each angle to `1e-6`) finds no setting above the closed form by more than the bar | `1e-8` | near the maximum `S` is quadratic in each angle error: `4 (1e-5)^2 = 4e-10`; bar 25 times that | 01 |
| G-VIS | with `h` on the ladder, the Kraus-evolved `S_e` equals `e^2 S_plane` (both reading), `e S_plane` (one reading) | `1e-9` | as G-S | 05, 06 |
| G-ALIGN | F2 value at every `h`, including `e = 0`, equals F2 at `h = 0` | `1e-9` | as G-S | 05 |
| G-TSIR | every printed `S_cond` and `S_e` is at most `2 sqrt 2 + 1e-9` and `S_e <= e^2 2 sqrt(1 + C^2) + 1e-9`; at least one row is within `1e-9` of `2 sqrt 2` (the same-cell pairs at even `t`) | `1e-9` | as G-S; the attaining row guards against a gate that passes by bounding nothing | 16 |
| G-CTRL-E | the maximally entangled control: the singlet at `t = 0` (both walkers at the origin, `A_0 = I`) gives `S_cond = 2 sqrt 2` at `h = 0` and `S_e = 2 sqrt 2 e^2` at every `h` of the ladder | `1e-9` | as G-S | 04, 16 |
| G-CTRL-P | the product control: the same walk started from `|r>|r>` gives `C = 0` and `S_cond = 2` for every announced pair with `p >= p_min`, and `S_e <= 2 e^2 <= 2` | `1e-9` | as G-S | 04 |
| G-TERN | `S_tern = p_xy S_cond` for every pair; with no click coded as `0`; the single-walker pairs have `<A B> = 0` | `1e-12` relative to `p_xy` | one multiplication; `3u` relative, bar `1e-12` | 07, 15 |
| G-SINGLE | A5: single walker, every announced pair of cells and every setting: `S_tern = 0` to the bit, `J_CH = -(p_A(+|j) + p_B(+|k))` | `1e-15` | the joint click probability is a product of two projectors on one cell vector: exactly `0`; `J_CH` is two sums of `<= 130` squares: `130 x 3u = 4.3e-14`; bar `1e-13` on `J_CH`, bit equality on `S_tern` | 07 |
| G-TP | the read `E` on the cell is trace preserving: `sum` of the density after the read equals before, for every `h` of the ladder, branch weights `(1 + e)/2` and `(1 - e)/2` | `5e-15` | `<= 8` flops per amplitude over `<= 130` amplitudes: summed in relative terms `8 u x 6 = 5e-15` | 12 |
| G-B1ZERO | protocol B outside the cone: `Delta` equals `0` by bit equality of the two runs at every `x_B` with `|x_B| > t'`, every `t'` of the ladder | exact | A6: identical operands | 03, 17 |
| G-B1IN | inside the cone at `t' = 1`: `Delta(+1) = -1.2402e-3`, `Delta(-1) = +1.2402e-3` | `5e-16` | `Delta` is `(0.0099006635)(0.684742 - 0.81)`: six-figure products; four flops `4.4e-16` | 03, 17 |
| G-B2 | protocol B2: `Delta` of walker 2's reduced distribution under party A's read, all `(x_A, x_B, t_r, t')` of the grid with `t' <= 32` | `3e-13` | A6b: `4 (2 t + 1) x 8 u = 2.3e-13` at `t = 32` | 02, 17 |
| G-TAIL | protocol C, zero transverse momentum: the far weight at cell `3 t_b + n` equals the ring transform of `exp(-i beta_t lift)`; `Delta` equals A7's formula; the infinite-row trigamma form equals it up to the ring's aliasing | `1e-13` absolute on weights; the aliasing: `2 sin^2(pi beta_t)/(pi^2 L)` with `L = 2048` cells | direct sum of `L = 4096` terms: amplitude error `<= 4096 u max|w| = 4.5e-13`, weight error `2 |w| x 4.5e-13` at `|w| <= 0.078` (`n >= 2`) is `7e-14`, bar `1e-13` | 13 |
| G-SLAB | the S2 permutation is a bijection (no clash, no hole) for `z` in `{1, 2}`; the norm after `n_arr` beats is 1 | `5e-15` per beat on the norm (`< 8 u x 6`) | one 2x2 product per state per sub-step, 15 sub-steps per beat: `15 x 8 u = 1.3e-14`; bar on the norm `5e-14` after 3 beats and `1e-12` at 31 beats (`31 x 1.3e-14 = 4e-13`) | 14 |
| G-ARRIVE | the first beat with non-zero amplitude at `x_B` equals the first beat at which the reachability set (booleans, same permutations, same sub-step list) contains `x_B` | exact | non-zero amplitude is exactly reachability: a product with a zero operand is exactly `0` | 14, 18 |
| G-WORD | the table has 16 words, all of even parity; every proper subset of the five bits has multi-information `< 1e-15`; all 25 groupings give `share = ln 2` by the engine's IPF and by the closed form `5 ln 2 - 4 ln 2` | `1e-12` | entropies of dyadic rationals; IPF converged to `1e-13` per sweep, 40 sweeps | 18, 19 |
| G-HB | entropies in nats: `H(uniform on 16) = 4 ln 2 = 2.772589` | `1e-15` | `ln` evaluated once | 19 |
| G-GHZ | D2: for each of the 12 patterns the bits `x_j` are `sigma_j s` with `sigma_j` read from `beat_from`/`bloch_axis` at the three places (axis parallel or antiparallel to `n` to `1e-9`); pair `I = ln 2`, `S_total = 2 ln 2`, `share = 0` | `1e-12` | `sigma_j` signs are exact; entropies of dyadic rationals | 18 |
| G-RIG | the 108 patterns' place sets equal HELD-READS-1B's: 36 at one, 60 at two, 12 at three | exact counts | integer counts | 18 |

## 9. Plants (each deliberate fault is a code path; each must turn the named gate red; every plant is a run after the gates and the rest)

| id | planted fault | gate that convicts it | why an honest instrument convicts it |
|---|---|---|---|
| 01 | the minus sign of CHSH placed on `<A_0 B_0>` instead of `<A_1 B_1>`, or party B's setting list used by party A | G-OPT and G-S | the closed-form angles no longer reach `S_e` for the labelled expression; the independent search finds a setting above it by `O(1)` |
| 02 | party B's statistics computed after conditioning on party A's outcome | G-B2 (and G-S) | `Delta` is `O(1)`: the conditional distribution of walker 2 differs from the marginal by the correlation |
| 03 | the cone check off by one cell: the cell at distance exactly `t' - t_r` treated as outside | G-B1ZERO and G-B1IN | `Delta(+1, t'=1) = -1.2402e-3` is non-zero and the plant calls it zero (or the run reports a non-zero `Delta` outside) |
| 04 | a product state labelled entangled (the control's start `|r>|r>` run as the singlet) | G-CTRL-E (and G-CTRL-P) | the control gives `2` where `2 sqrt 2` is required |
| 05 | `E` applied at both places when one was staked; and the converse | G-VIS | `e^2 S` against `e S`: `2.71752` against `2.77242` at `h = 0.02`, `0.0549` apart |
| 06 | `e` used in place of `e^2` for the two-party visibility | G-VIS | `2.77242` against `2.71752` |
| 07 | no click coded as `+1` instead of `0` | G-TERN and G-SINGLE | `S_tern` of a single walker is non-zero (`<A B> = a b` of one party's `+1` and the other's spin) and `S_tern != p_xy S_cond` |
| 08 | the position projector omitted: the spin read taken on the whole walker's reduced spin (position traced) | G-CLOSED, G-JOINT and G-DET | `C` of the `t = 3` mirror pair is `0.66816`; the traced-position spin state is mixed and has `C = 0` |
| 09 | `A_y` used in place of `A_y^T` in `M_xy` | G-CLOSED and G-DET | `||M||_F^2` of the `t = 3` mirror pair is `0.070897` against a different value; `p` and `C` differ at the third figure |
| 10 | the coin applied after the shift | G-CLOSED and G-CONE | `A_0^(2)` and `A_1^(3)` differ (the order changes the sums of paths); G-MIRROR's relation fails |
| 11 | a right-mover shifted two cells on one frame | G-CONE and G-NORM | amplitude beyond `t`; the cell-sum of norms breaks |
| 12 | the read's Kraus `K0 = sqrt((1 + e)/2) I` replaced by `K0 = sqrt((1 + e)/2) Pi_x` only (the other cells dropped) | G-TP | the trace falls by the weight outside the cell, `O(1)` |
| 13 | the drive's `beta` doubled (`beta = lambda z` instead of `lambda z/2`) | G-TAIL | `beta_t = 6 lambda t_b = 0.3` against `0.15`: the weight `0.206107 -> 0.6545` factor `3.2` in `sin^2` |
| 14 | the slab's wall without the spin flip (a non-bijection) | G-SLAB and G-ARRIVE | clashes: the norm is not conserved by a non-unit step; or the arrival beat differs from reachability |
| 15 | `S_tern` reported where `S_cond` is staked (label swap) | G-TERN and G-S | the printed value is `p_xy` times the staked one |
| 16 | the state not normalised in the tensor `T` (`||psi||^2 = 1.03`) | G-TSIR and G-CTRL-E | `S` exceeds `2 sqrt 2` or the control misses `2 sqrt 2` |
| 17 | party B's statistics read at frame `t' - 1` in protocol B or B2 | G-B1IN and G-B2 | the edge-cell values at `t' = 1` change; `Delta(+1)` is zero at frame 0 |
| 18 | the word table includes the 16 odd-parity words (32 words) or the patterns' place sets are taken from the 36 one-place patterns | G-WORD, G-RIG and G-GHZ | the multi-information of a proper subset is non-zero; the counts differ |
| 19 | entropies in base 2 (`log2`) in D | G-HB and G-WORD | `4 ln 2 = 2.7726` against `4` |
| 20 | an empty pair set (every pair filtered by `p_min`) or `t = 0` rows only, run through the gates | G-NORM, G-TSIR (all gates by `n_cases = 0`) | a gate that cannot count a case is red |

## 10. Instrument plan (tasks only)

Rust only, in the engine crates, so the engine grows. Every run goes through the repository's scheduler wrapper, the literal command given in the run brief; a breach of the resource ceiling stops the run at the first breach. The largest state is `(2(2 x 32 + 1))^2 = 16,900` amplitudes for the explicit joint evolution at `t = 32` and `130 x 130` per party at `t = 64`; the cell-resolved arms keep only the `A_x` matrices (65 real 2x2). The line walker of arm C is DRIFT-2's `drift2` code.

1. A module in `holon-closure` (`bell.rs`): the propagators `A_x^(t)`, the joint state matrix, the pair state `M_xy`, the correlation tensor and its SVD, the Kraus read at a cell, the plane block, the closed forms of A3, A4, A12.
2. The same module: the single-walker arm (`SINGLE`), the two-walker explicit joint evolution `U Psi U^T`, protocols B and B2.
3. An example `bell1.rs` as a thin caller; no Python.
4. Arm C: protocol C on the DRIFT-2 line walker (undriven control and driven rows at the four transverse rows, the closed forms of A7), and C-slab on the slab arm with the reachability gate (`G-ARRIVE`).
5. Arm D: the word table from the frame-sixteen code, the 25 groupings, the IPF share, the 12 three-place patterns from the held-pattern census, the sign vectors from `beat_from` and `bloch_axis`, the pair and total multi-information.
6. The gates of section 8 and the plants of section 9 as a `Plant` enum in the instrument; the table printer for the section 5 values and the section 7 lines.
7. Calibrate: print the bars of section 8 before any read; print the section 5 values next to the run's.

## 11. What is NOT claimed

- Anything about a sample of material or a laboratory Bell test. The two walkers are two copies of the engine's position walk; the source is a singlet at one cell; the reads are the engine's.
- That the engine's banked read `E` is a physical measurement. It is applied as the engine's operator, on the walker's chirality, with the click and a projective readout around it.
- That the two senses are one. A violation of `S <= 2` is a statement about correlation (sense 1). Arm A6b says no signal crosses between the two walkers at any separation. Reach (sense 2) is read only by arms B and C.
- That the single-walker arm A(i) is a test of the world's single-photon non-locality. The engine has no local mixing of occupation sectors, so the arm reads the walk, not that experiment (not decided 2).
- That `S_cond` is a loophole-free test. It is conditioned on both walkers being found; the fair-sampling convention is the stake's (not decided 3). `S_tern` is printed and never exceeds 2 (`S_tern = p_xy S_cond`, `p_xy <= 1/2`).
- That the 60 patterns held at two places are two parties. Section 2 shows they are two times of one mode.
- That the driven walk's reach is a physical signal. Arm C is a statement about the drive of DRIFT-1 and the slab of DRIFT-2 and inherits their scope: the drive's step reaches across cells, and the slab is a bijection on one lattice with a wall that reflects.
- That the third found in the words (D1) is nature's or that the parity of five signs is a Bell-type object.

## 12. Not decided from the code, and what this draft assumed

1. **What a "place" is.** The held-pattern record's places are sub-steps of the beat, not cells. This draft takes arm A on the position walk (cells), with the 108 used in arms C and D. If the intended parties are two cells of the three-dimensional walk, the arm A source and propagators change to the beat walk on the lattice (`walk3.rs`); the closed forms of A3 and A12 stay, the matrices `A_x` do not.
2. **The single excitation's local mixing.** The engine has none. The draft staked A(i) as the null arm (A5). A reference-mode arm (each party adds a walker prepared in a coherent reference and mixes it at the site) is a second walker per party and is not staked.
3. **The post-selection convention.** `S_cond` is the headline, with `p_xy` and `S_tern` beside it. A detection-efficiency form (Eberhard's) needs a stated efficiency; the draft states none.
4. **The read carrier.** The draft applies `E` to the walker's chirality Bloch vector with `sigma_z` the right/left population, using R3 of READ-1 as precedent. The axes `chi_axis` and the diagonal are the banked two; whether `chi_axis` (defined in the flavour carrier) is meaningful on the chirality is not decided by the code.
5. **The source.** A singlet at one cell at frame 0 with both walkers co-located. A source at two adjacent cells, a triplet, or a source with a different phase changes `C_xy` through the same `K = A_x A_y^(-1)` structure only for the singlet; the other Bell states give other filtered states.
6. **The walker's initial spin in protocol B.** `(1, 0)` and the read at frame 0 at the origin. The walk's own reset uses `(1, i)/sqrt 2` (`walk.rs`); the draft does not use it because it is symmetric and the read's spin flip would then change little.
7. **The D2 carrier.** The bits `x_j = sigma_j s` are this draft's definition of a three-place pattern's content. The held record gives place sets, not bits. Other carriers (the sign of the place charge `F(p) - mean`, the read outcome of a weak read) give other joints; the PAT-PAIRVISIBLE branch is a statement about this carrier.
8. **The slab's geometry and the arrival formula.** `W = 120`, `g_A = g_B = 16`, `ceil(32/3 + 20) = 31`; the rounding at sub-step boundaries in the wall is traced by the run, not by hand. A second geometry with an integer ratio would remove the ceiling but gives a tie.
9. **Line reduction against the three-dimensional walk for arm C.** The draft uses the DRIFT-2 line reduction (weights summed over the transverse momenta by Parseval). The three-dimensional walker is the referee only at DRIFT-1's lattices.
10. **The pair-probability cut.** `p_min = 1e-6` gives `bar_S = 1e-9`. A lower cut raises the number of pairs and the bar together.
11. **A three-party Mermin test.** The word's and the three-place patterns' structure (arm D) has the shape of a three-party Bell test; BELL-1 does not stake a Mermin-GHZ test on three walkers.
12. **A time-like Bell test on the 60.** A Leggett-Garg inequality between the two held places of one mode is the right object for those patterns; it answers a different question (correlation in time, not between places) and is not staked.
13. **Reads per party.** One read of width `h` per party; a ladder in total width. Whether the banked schedule's `T` reads of widths `h_t` compose as `e = exp(-sum h_t)` on the chirality is the semigroup of READ-1 `gamma = 1`; the ladder's `2 + 1/512` row assumes it.
14. **Frames past 64.** The position walk resets at 300; the draft stakes at most `t = 64`.

## 13. Cost, as tasks

- Write `bell.rs` (propagators, joint state, Kraus read, tensor, SVD, closed forms).
- Write the single-walker and two-walker arms and protocols B, B2.
- Write the arm C caller on the DRIFT-2 line walker, with the zero-transverse closed forms and the slab arrival gate.
- Write arm D (word table, IPF, 25 groupings, 12 patterns, sign vectors).
- Write the 25 gates and 20 plants and the table printers.
- Run the gates and plants at lattice 32 (arm D, arm C) and at `t <= 32` (arms A, B); then the staked reads; then the results record with every branch that fired.
