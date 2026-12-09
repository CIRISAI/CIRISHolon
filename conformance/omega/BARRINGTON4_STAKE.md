# BARRINGTON-4 stake: exact complexity placement of the walk across six resource regimes

DRAFT 2026-12-08 (committed alone before blind adversarial review, code, build or run). Sequel to BARRINGTON-1 (`BARRINGTON1_RESULTS.md`), BARRINGTON-2 (`c8f7505d`), B2-BRIDGE (`c82466ad`), and BARRINGTON-3 (`eb40d359`). Answers thread item 3 of the BARRINGTON line mandate: placing the walk in its exact complexity class under each of six resource settings, with proved/cited theorems and exact numerical verifications.

## Spine witnesses and misfit contacts

witness: `CIRISHolon.StraightLine.frame_zero`
witness: `CIRISHolon.StraightLine.frame_moves_one_cell`
witness: `CIRISHolon.StraightLine.cone_frames`
witness: `CIRISHolon.StraightLine.hopPerm`
witness: `CIRISHolon.StraightLine.step3_thirds`
witness: `CIRISHolon.OffsetWalk.speed_bound`
witness: `CIRISHolon.Read.read`
witness: `CIRISHolon.Read.read_axis`
witness: `CIRISHolon.Read.read_across`
witness: `CIRISHolon.Read.read_contracts`
witness: `CIRISHolon.Read.read_mixture`
witness: `CIRISHolon.Read.count_kept`
witness: `CIRISHolon.Locks.antiparticle_frame`

misfits: `M-SPINE-UNREAD`, `M-PLANT-OBS`, `M-PLANT-SECTOR`, `M-CONTROL-CANNOT-FAIL`, `M-BOUND-HYPOTHESIS-UNMET`, `M-HOMOG`, `M-VOLUME-SCALE`, `M-COND-PROBE`, `M-NONBIJECTIVE-STEP`, `M-PROBE-EIGENSTATE`, `M-TAG-AS-PROPERTY`, `M-SCREEN-SCOPE-UNSTATED`, `M-SORTS-NOT-SEPARATES`, `M-GAUGE-LAUNDER`

**What the spine proves and what this stake reads.** `StraightLine.lean` and `OffsetWalk.lean` prove the frame `F_0` is a translation-invariant bijection with reach `1` cell per frame (`cone_frames`, `frame_moves_one_cell`, `speed_bound`) and exact thirds on the beat (`step3_thirds`). `Read.lean` proves the read `R_n(e)` is a linear unital contraction equal to the mixture `cos^2(g) I + sin^2(g) flip(n)` at `e = cos(2 g)` (`read_contracts`, `read_mixture`, `count_kept`). None of those theorems places the walk across the six computational resource regimes named in the mandate: (R1) single-thing external frames, (R2) walk + read as only nonunitary step, (R3) read outcomes vs postselection (`PostBQP = PP`), (R4) the 2,048 cuts of the weave, (R5) the rank-one read and exact thirds as computational constraints, and (R6) the speed-limit light cone vs `NC` and `AC` depth bounds. Those six placements are Lines R1 through R6.

## The question, in one piece

For each of the six resource settings of the walk and its read, what exact complexity class does the walk sit in, which theorems force that placement, and do exact computations on the smallest decisive witnesses confirm every hypothesis and obstruction?

## Instrument of record (Rust exact referee, why no dedicated WASM tier)

BARRINGTON-4 computes exact finite-group derived series in `Cyc<32>` (`2O` order `48`), exact `4x4` Choi matrix eigenvalues and `4`-qubit Stinespring partial traces, `n in {4, 6, 8}` Aaronson `PostBQP` majority-gadget Born probabilities, `SU(2)` shifted-cut conjugacy, `3x3` rank-one democratic projector invariants and `Z_3`-conserving dual-rail Makhlin invariants, and `Walk3` `64^3` light-cone zero-signal horizons (reusing `Walk3`, which is already bit-for-bit gated to Tier S1 `kernel.wasm` in `S1_RESULTS.md` and `B2_BRIDGE_RESULTS.md`, and `barrington2_ref`, already bit-for-bit gated to Tier B2 `b2.wasm`). Per the mandate rule ("Where exact cyclotomic arithmetic makes a WASM tier disproportionate, the stake says so and why, and the Rust exact referee is the instrument of record for that line"), writing a new WebAssembly tier solely to duplicate S1's `Walk3`, B2's `Cyc<32>` arithmetic, and a `4x4` eigensolver is disproportionate; the zero-dependency Rust exact referee `engine/crates/holon-closure/src/barrington4_ref.rs` and driver `engine/crates/holon-closure/examples/barrington4.rs` are the instrument of record for BARRINGTON-4.

## Six staked resource regimes, theorems, and hand predictions

### Line R1 — Externally chosen frames on one thing (`ACC^0[6]` on 4-grid vs `NC^1` on 8-/32-grid)

- **Complexity placement:**
  - **4-grid (`m_a in {0, 8, 16, 24}` on the 32-grid):** generates the binary octahedral group `2O` (`|G| = 48`). Its exact derived series `G^(0) -> G^(1) -> G^(2) -> G^(3) -> G^(4)` has orders **`48 -> 24 -> 8 -> 2 -> 1`** (solvable of derived length `4`, abelian quotients of orders `2, 3, 4, 2`). By **Barrington and Thérien (1988)** (*J. ACM* 35, 941), polynomial-length branching programs over a finite solvable group compute strictly inside **`ACC^0[6]`** (`subseteq NC^1`).
  - **8-grid and finer (e.g. 32-grid `<a, y, x>`):** non-solvable (`w = y x y^-1 x` has non-algebraic-integer trace `(2 + sqrt 2)/2` in `Z[zeta][1/2]`, dense in `SU(2)`). By **Barrington (1989)** and **Ablayev, Moore and Pollett (2002)** (`PRIOR_ART.md` row C13), polynomial-length externally chosen sequences of 1-thing frames compute all of **`NC^1`**, and conversely any polynomial product of `2x2` matrices is evaluated by a balanced binary product tree in `O(log n)` depth (`NC^1`). Exact class: **`NC^1`**.
- **Witness computed:** Exact BFS in `Mx<32>` computing the derived series `G^(k+1) = [G^(k), G^(k)]` of the 4-grid group `<a, y, u4>` (`48 -> 24 -> 8 -> 2 -> 1`) vs non-solvability of the 32-grid `<a, y, x>` (`w = y x y^-1 x` has `e(tr(w)) = 1` and `[w, c w c^-1] != I_2`, non-solvable).

### Line R2 — Walk with the read as its only nonunitary step (`BQP`, Aharonov, Kitaev & Nisan 1998)

- **Complexity placement:** The read `R_n(e)(rho) = ((1 + e)/2) rho + ((1 - e)/2) (n . s) rho (n . s)` (`Read.lean`: `read_mixture`, `read_contracts`, `count_kept`; `PRIOR_ART.md` rows C37, C38) is a linear CPTP unital contraction for every `e in [0, 1]`. By **Aharonov, Kitaev and Nisan (1998)** (*STOC 1998*, `quant-ph/9806029`), any polynomial-size quantum circuit with mixed states and CPTP channels simulated via Stinespring dilations (`1` fresh ancilla per read) sits **EXACTLY in `BQP`**. Monotonic trace-distance contraction `D(R(rho), R(sigma)) <= D(rho, sigma)` rules out nonlinear-QM `#P`/`NP` amplification (Abrams and Lloyd 1998).
- **Witness computed:**
  1. Exact Choi matrix `J(R_n(e)) = (I (x) R_n(e))(|Phi+><Phi+|)` (`|Phi+> = (|00> + |11>)/sqrt 2`) at `n = n_S1R = (sqrt(3)/2, 0, 1/2)` and `e in {0.0, 0.5, 29/35, 1.0}`: eigenvalues are `{(1 + e)/2, (1 - e)/2, 0, 0}` (`min_eig >= -tol_short`, completely positive, trace-preserving `Tr_2(J) = I_2 / 2`).
  2. Exact Stinespring simulation: a 2-qubit (`n = 2`) circuit applying `K(pi/4)` + read `R_{n_S1R}(29/35)` on qubit `0` + `(y (x) x)` + read `R_{e_3}(1/2)` on qubit `1` produces the identical `4x4` density matrix `rho_mixed` as tracing out `k = 2` fresh ancilla qubits from the `4`-qubit pure unitary circuit `U_read(e_3, g_2) (y (x) x) U_read(n_S1R, g_1) K(pi/4) |++>|00>` (`||rho_mixed - rho_stinespring||_max <= tol_short`).
  3. Trace-distance contraction: across `16` pure-state pairs `(rho, sigma)`, `D(R_n(e)(rho), R_n(e)(sigma)) <= D(rho, sigma) + tol_short` at `e = 29/35` (strictly `<` for transverse pairs).

### Line R3 — Postselection on read outcomes vs Born measurement (`BQP` physical vs `PostBQP = PP`, Aaronson 2005)

- **Complexity placement:**
  - **Aaronson (2005)** (*Proc. R. Soc. A* 461, 3473, `quant-ph/0412187`) proved **`PostBQP = PP`** (containing `NP` and `PH` via Toda's theorem).
  - **What the walk's read gives physically:**
    1. Unconditionally (bath traced out): the linear CPTP channel `R_n(e)` (`BQP`).
    2. Reading bath `B` in the `Z`-basis after `U_read(n, g) (rho_A (x) |0><0|_B) U_read^dag`: Kraus operators `K_0 = cos(g) I` and `K_1 = -i sin(g)(n . s_A)` yield **state-independent** probabilities `P(0) = cos^2(g)` and `P(1) = sin^2(g)` (zero information about `rho_A`, zero postselection).
    3. Reading bath `B` in the `Y`-basis (`|+i>, |-i>`): yields POVM effects `E_{+-i} = (1/2)(I +- sin(2 g)(n . s_A))` (exact projective measurement at `g = pi/4`). Sampling from `P(y) = Tr(E_y rho)` is **ordinary Born measurement (`BQP`)**, NOT free postselection.
  - **Decisive quantitative witness (Aaronson's `PP` majority gadget at `n in {4, 6, 8}`, `N = 2^n`, `k = n - 1`):** Comparing `s = N/2` (NO) vs `s = N/2 + 1` (hard YES) under `H^(x n)` + `H_out` + weight `D_k = diag(2^{-k}, 1)` (realized by bath-read POVM `P(flag=1 | 0) = 2^{-2k}, P(flag=1 | 1) = 1`):
    - Postselected acceptance probability `P_post(1 | flag)`: **`0.0` exact** at `s = N/2` vs **`0.5` exact** at `s = N/2 + 1` at EVERY `n in {4, 6, 8}` (confirming `PostBQP = PP` if postselection is granted as a non-physical axiom).
    - Physical Born probability `P_Born(flag)` at `s = N/2 + 1`: **`1/64` (`n=4`), `1/1024` (`n=6`), `1/16384` (`n=8`)**, decaying as exact **`2^{-(2n-2)} = 4^{-(n-1)}`** (`P_Born(n+2) / P_Born(n) = 1/16` exact, requiring `Theta(4^n)` physical trials without a non-physical postselection oracle).
  - **Verdict:** The walk's read gives **ONLY Born measurement (`BQP`)**, NOT postselection (`PostBQP = PP`).

### Line R4 — The 2,048 worlds of the census and the coarsest cut (`BQP` for fixed cut; at most `BQP/poly` for per-step choice)

- **Complexity placement:** The census counts `2,048 = 2^11` cuts/starting points of the 15-step beat (`CLAUDE.md` step 12; `BEAT_SURVEY2_PART1_RESULTS.md`, campaign 113).
  - Selecting ONE world from `2,048` is a fixed constant of `11` bits (`O(1)`, independent of input length `n`). Because `BQP` with `O(1)` advice equals **`BQP`**, choosing among the `2,048` worlds produces **zero complexity enlargement**.
  - Selecting a cut per step `t = 1..poly(n)` depending only on `n` is a polynomial sequence of `11`-bit symbols, i.e., polynomial non-uniform advice: at most **`BQP/poly`** (or **`NC^1/poly`** for 1-thing frames).
  - Every shifted-start cut of the 5-step frame `F_0 = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` is **unitarily conjugate** to `F_0` (`U_s(k) = V_s(k) U_0(k) V_s(k)^dag`), sharing the exact spectrum `cos omega = cos k_1 cos k_2 cos k_3` and identical computational class.
- **Witness computed:** Across all `5` cyclic starts `s in {0, 1, 2, 3, 4}` of the 5-step frame and `64` momenta `k` (`4^3` grid), verify exact unitary conjugacy `||U_s(k) - V_s(k) U_0(k) V_s(k)^dag||_max <= tol_short` and trace equality `|tr(U_s(k)) - 2 cos k_1 cos k_2 cos k_3| <= tol_short`, plus verify that a finer 6-step cut `F_6 = S_1(1) S_2(1) S_3(1) S_3(1) S_2(1) S_1(1)` and a 7-step split cut `F_7 = S_1(1) S_2(1) S_3(1) S_1(1) S_3(1) S_2(1) S_1(1)` (different dispersion!) remain exact `SU(2)` unitaries (`det = 1`, `U U^dag = I_2`) inside the same local-walk `BQP` class.

### Line R5 — The rank-one read and the exact thirds as computational constraints (`TC^0 subseteq NC^1` alone; `ACC^0[3]` 1-particle `Z_3`; `BQP` encoded)

- **Complexity placement:**
  1. **Rank-one read (`M_dem = (1/3) J_3`, campaign 129):** A rank-one projector `P = |v><v|` has eigenvalues `{1, 0, 0}` (`rank = 1`, 2D nullspace annihilated). Any product `P_k ... P_1` of rank-one operators has `rank <= 1` and equals `|v_k>(prod <v_j | v_{j-1}>)<v_1|` — a scalar inner-product chain evaluable in **`TC^0 subseteq NC^1 subseteq P`**.
  2. **Exact thirds (`Z_3` beat-phase charge conservation, `StraightLine.step3_thirds`):** On a **single** 3-phase register, strict `Z_3` charge conservation (`[U, Q_3] = 0` with `Q_3 = diag(0, 1/3, 2/3)`) forces every operator to be diagonal in the charge basis -> abelian group (`[U_1, U_2] = 0`), collapsing single-particle computing to **`ACC^0[3] subseteq NC^1`** (no non-commuting AND gate!).
  3. **Encoded multi-particle `Z_3` / thirds sector (Bacon, Kempe, Lidar & Whaley 2000; Kempe et al. 2001):** Encoding 1 logical qubit into two modes of fixed total charge `Q_tot = 1/3` (`|0_L> = |1/3, 0>`, `|1_L> = |0, 1/3>`, dual-rail) allows charge-conserving exchange `exp(-i theta (|0_L><1_L| + |1_L><0_L|))` and phase `exp(-i phi (|0_L><0_L| - |1_L><1_L|))` plus diagonal charge-conserving two-logical-qubit contact `exp(-i (pi/4) Z_{L,1} (x) Z_{L,2})` (`[H, Q_tot] = 0`), preserving **full `BQP` universality** with `O(1)` (`2x`) encoding overhead!
- **Witness computed:**
  - Exact `3x3` `J_3 / 3`: verify `(J_3/3)^2 = J_3/3`, `tr(J_3/3) = 1`, `rank = 1`, and `|| (J_3/3) v || = 0` on both orthogonal nullspace vectors `(1, -1, 0)/sqrt 2` and `(1, 1, -2)/sqrt 6`.
  - Exact single-particle `Z_3`: verify `[U_1, U_2] = 0` for any two `Q_3`-conserving 3x3 unitaries.
  - Exact encoded logical qubit in `Q_tot = 1/3`: verify `[U_exch, Q_tot] = 0`, `[U_ph, Q_tot] = 0`, `[U_ent, Q_tot] = 0`, logical `w_L = y_L x_L y_L^-1 x_L` has `e(tr(w_L)) = 1` (dense `SU(2)_L`), and logical 2-qubit contact has exact Makhlin `(G_1, G_2) = (0, 1)` (`C_max = 1`) while conserving `Q_tot` identically!

### Line R6 — Speed limit (`v <= 1` cell/frame) as a light cone vs `NC` and `AC` depth bounds (`T >= (n^{1/D} - 1)/2`, `QNC^0` at constant `T`)

- **Complexity placement:** By `StraightLine.cone_frames` and `OffsetWalk.speed_bound`, one frame moves information by at most `1` cell per axis (`2` half-cells). On a `D`-dimensional lattice (`D = 1, 2, 3`), a site `x_0` after `T` frames depends ONLY on the causal cone `||x - x_0||_inf <= T` containing at most `(2 T + 1)^D` cells.
  - **Unconditional geometric lower bound:** Computing ANY Boolean function `f(x_1, ..., x_n)` depending on all `n` spatially separated input cells (`OR_n` and `PARITY_n` alike) requires `(2 T + 1)^D >= n`, i.e., **`T >= (n^{1/D} - 1) / 2 = Omega(n^{1/D})`** frames (`Omega(n)` in 1D, `Omega(n^{1/3})` in 3D).
  - **Comparison with `AC^0` / `NC^1`:** Unlike `AC^0` (where unbounded fan-in gives `OR_n` depth `1` while `PARITY_n` requires super-polynomial size, Furst–Saxe–Sipser 1984 / Håstad 1986), the walk's light cone enforces bounded fan-in `(2 T + 1)^D` on BOTH `OR_n` and `PARITY_n`. At constant `T = O(1)`, the walk sits in **`QNC^0`** (where Bravyi, Gosset & König 2018 separate `QNC^0` from `NC^0` on relational search). Because `Omega(n^{1/D})` is **polynomial in `n`**, the speed limit **does NOT separate `P` from `NP` or `BQP` from `NC`**.
- **Witness computed:** Direct causal-horizon test on `Walk3` (`64^3` lattice, `T = 4` frames, reach `8` half-cells = `4` cells): placing a perturbation at `(32, 32, 32 + 2 d)` for `d in {1, 2, 3, 4, 5, 6}` cells (`2 d` half-cells) and reading site `(32, 32, 32)` after `T = 4` frames gives:
  - `d in {5, 6}` (strictly outside light cone `d > T = 4`): **`0.000e0` EXACT** change in amplitude at `(32, 32, 32)`!
  - `d in {1, 2, 3, 4}` (inside/on light cone `d <= T = 4`): nonzero causal signal at `(32, 32, 32)` (`d = 4` hits exact `|u| = 1/16 = 0.0625`? Note `S_3(2)` shifts by `2` half-cells per frame, so `4` frames shift by `8` half-cells = `4` cells along axis 3 -> `|amp| > 0` at `d = 4`!).

## Derived tolerances

All exact `Cyc<32>` / `Cyc<8>` checks (R1 group orders & derived series, R3 `P_post`, R5 `J_3/3` & `Z_3` commutator & logical `e(tr(w_L))` & Makhlin `(0, 1)`, R6 outside-cone `0.0` exact dyadic `Walk3`) use **`0` tolerance**. All `f64` checks use `tol_short = 1e-12`, derived from IEEE-754 unit roundoff `u = 2^-53 = 1.11e-16` over `< 200` complex ops (`200 * 16 * u = 3.55e-13 <= 1e-12`).

## Gates (C0 to C5) and Plants (P-C0 to P-C5)

Every gate must pass GREEN and every plant must be CONVICTED before Lines R1 to R6 are read:
- **C0 (R1 finite-group BFS & commutator verifier):** Verify `|2O| = 48`, unitarity `U U^dag = I_2` of all `48` elements in `Cyc<32>`, and closure under multiplication & inverse.
  - **P-C0:** Add eighth-turn `x = U(0, 0, 2)` into the finite-group cap-`60` BFS -> exceeds cap `60` (`None`, infinite group). Must turn C0 RED.
- **C1 (R2 Choi matrix & Stinespring trace verifier):** Verify `Tr(J(R_n(e))) == 1`, `||Tr_2(J) - I_2 / 2||_max <= tol_short`, and Hermiticity `||J - J^dag||_max <= tol_short`.
  - **P-C1:** Feed the non-CP off-plane map `diag(e, 1, 1)` (`PRIOR_ART.md` row C41) at `e = 0.5` -> `min_eig(Choi) = -(1 - e)/4 = -0.125 < -tol_short` (non-CP!). Must turn C1 RED.
- **C2 (R3 `U_read` `Z`-basis vs `Y`-basis bath POVM completeness):** Verify `K_0^dag K_0 + K_1^dag K_1 = I_2` and `E_{+i} + E_{-i} = I_2` to `<= tol_short`, and `P_Z(0) = cos^2 g` is independent of input `|psi> in {|0>, |1>, |+>, |+i>}`.
  - **P-C2:** Replace `K_1` by `2 K_1` (non-trace-preserving map) -> `||K_0^dag K_0 + 4 K_1^dag K_1 - I_2||_max = 3 sin^2 g > 0.1`. Must turn C2 RED.
- **C3 (R4 frame unitarity & determinant verifier):** Verify `||U_s(k) U_s(k)^dag - I_2||_max <= tol_short` and `|det(U_s(k)) - 1| <= tol_short` across all `5` cyclic starts and `64` momenta, plus `F_6` and `F_7`.
  - **P-C3:** Drop the second `S_1(1)` from `F_0` -> breaks `tr(U_0(k)) = 2 cos k_1 cos k_2 cos k_3` at `k = (pi/3, pi/4, pi/5)` (`err > 0.1`). Must turn C3 RED.
- **C4 (R5 rank-one & `Q_tot` symmetry verifier):** Verify `J_3/3` is Hermitian idempotent of trace `1` and `Q_tot = Q_A (x) I + I (x) Q_B` is Hermitian with `2`-dimensional `Q_tot = 1/3` eigenspace `{|1/3, 0>, |0, 1/3>}`.
  - **P-C4:** Replace `J_3/3` by `I_3` (rank `3`) -> `tr = 3 != 1` and nullspace norm `= 1 != 0`. Must turn C4 RED.
- **C5 (R6 `Walk3` norm & reach calibration at `T = 4`):** Verify `Walk3::new()` at `T = 4` has `|norm - 1| <= 1e-10` (exact `1.0`) and `reach == 8` half-cells (`4` cells).
  - **P-C5:** Freeze `Walk3` at `T = 0` -> `reach = 0 != 8`. Must turn C5 RED.

## Kills and Staked Branches (R1 to R6)

- **K-GATE:** Any gate C0–C5 RED or any plant P-C0–P-C5 not CONVICTED -> `NOT READ`.

Within each line, branches are tested top-to-bottom; **exactly one branch fires per line**:

| line | top branch (exact placement confirmed) | fallback branch |
|---|---|---|
| **R1** | **R1-NC1-AND-ACC0:** 4-grid derived series `48 -> 24 -> 8 -> 2 -> 1` exact (solvable -> `ACC^0[6]`), AND 32-grid `e(tr(w)) >= 1` and `[w, c w c^-1] != I_2` exact (non-solvable -> `NC^1`) | **R1-MISMATCH:** fails `R1-NC1-AND-ACC0` |
| **R2** | **R2-BQP-EXACT:** Choi `min_eig >= -tol_short` for all `e in {0, 0.5, 29/35, 1}`, Stinespring 4-qubit trace matches mixed 2-qubit circuit `<= tol_short`, and trace distance contracts on `16/16` pairs | **R2-MISMATCH:** fails `R2-BQP-EXACT` |
| **R3** | **R3-MEASUREMENT-ONLY-BQP:** `Z`-basis bath readout is state-independent (`<= tol_short`), `Y`-basis is POVM/projective Born measurement, Aaronson PP gadget has `|P_post(s=N/2) - 0| <= tol_short` and `|P_post(s=N/2+1) - 0.5| <= tol_short`, AND physical `|P_Born(s=N/2+1) - 2^{-(2n-2)}| <= tol_short` across `n in {4, 6, 8}` (`1/64, 1/1024, 1/16384`) | **R3-MISMATCH:** fails `R3-MEASUREMENT-ONLY-BQP` |
| **R4** | **R4-BQP-CONSTANT-CUTS:** all `5` cyclic starts are unitarily conjugate to `F_0` (`<= tol_short`) with identical trace `2 cos k_1 cos k_2 cos k_3` on `64/64` momenta, and `F_6`, `F_7` remain exact `SU(2)` local walks (`BQP` for fixed cut, `<= BQP/poly` for per-step choice) | **R4-MISMATCH:** fails `R4-BQP-CONSTANT-CUTS` |
| **R5** | **R5-RANK1-TC0-THIRDS-ENCODED-BQP:** `J_3/3` is exact rank-1 idempotent annihilating the 2D nullspace (`<= tol_short`), single-particle `Z_3` operators commute (`0` commutator -> `ACC^0[3]`), AND `Q_tot = 1/3` dual-rail encoded gates commute with `Q_tot` while giving dense `SU(2)_L` (`e(tr(w_L)) = 1`) and exact Makhlin `(0, 1)` (`BQP`) | **R5-MISMATCH:** fails `R5-RANK1-TC0-THIRDS-ENCODED-BQP` |
| **R6** | **R6-LIGHTCONE-POLY-BOUND:** `Walk3` at `T = 4` has `0.0` EXACT causal signal at `(32, 32, 32)` for perturbations at `d in {5, 6}` cells (`d > T`) and strictly nonzero signal (`> 1e-6`) for `d in {1, 2, 3, 4}` cells (`d <= T`), confirming unconditional `T >= (n^{1/D} - 1)/2 = Omega(n^{1/D})` (`QNC^0` at constant `T`, polynomial, does not separate `P` from `NP`) | **R6-MISMATCH:** fails `R6-LIGHTCONE-POLY-BOUND` |

## Honesty about P and NP

Every physical regime in BARRINGTON-4 sits inside **`BQP`** (or below: `TC^0`, `ACC^0[3]`, `ACC^0[6]`, `NC^1`, `QNC^0`), or at most **`BQP/poly`** under non-uniform per-step cut advice. `PostBQP = PP` (which contains `NP`) requires a non-physical postselection axiom that the walk's Born-rule read does NOT provide. None of the six placements resolves P against NP.

## Credit and prior art

Checked against `PRIOR_ART.md` (`M-SCREEN-SCOPE-UNSTATED`: scope is `PRIOR_ART.md` plus cited complexity papers below).
- **Barrington (1989); Barrington and Thérien (1988); Ablayev, Moore and Pollett (2002):** `NC^1` completeness of non-solvable branching programs and `ACC^0` placement of solvable groups (`PRIOR_ART.md` row C13).
- **Aharonov, Kitaev and Nisan (1998):** *STOC 1998*, `quant-ph/9806029` — mixed-state CPTP circuits equal unitary `BQP`.
- **Abrams and Lloyd (1998):** *Phys. Rev. Lett.* 81, 3992 — nonlinear QM solves `#P`/`NP` (ruled out by linear CPTP contraction).
- **Aaronson (2005):** *Proc. R. Soc. A* 461, 3473, `quant-ph/0412187` — `PostBQP = PP`.
- **Bacon, Kempe, Lidar and Whaley (2000); Kempe, Bacon, Lidar and Whaley (2001); Kitaev, Mayers and Preskill (2004):** Encoded universality under conservation laws / superselection rules.
- **Furst, Saxe and Sipser (1984); Håstad (1986); Bravyi, Gosset and König (2018)** (*Science* 362, 308): `AC^0` lower bounds vs geometric `QNC^0` light-cone bounds.
- **Fujiwara and Algoet (1999); King and Ruskai (2001); Kraus (1983); Stinespring (1955):** Complete positivity of qubit channels (`PRIOR_ART.md` rows C37, C38, C41).
