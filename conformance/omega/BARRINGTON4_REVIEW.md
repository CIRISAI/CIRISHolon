# BARRINGTON-4 Stake — Blind Adversarial Review

**Target:** `conformance/omega/BARRINGTON4_STAKE.md` (DRAFT 2026-12-08)  
**Reviewed against:** `CLAUDE.md`, `PRIOR_ART.md`, `engine/crates/holon-closure/src/{frames_exact,walk3,barrington2_ref}.rs`, and `lean/CIRISHolon/{StraightLine,OffsetWalk,Read,Locks}.lean`

## Verdict

**DO NOT FREEZE**

The draft stake contains seven blocking defects: three mathematical/physical errors in Lines R1, R5, and R6 (one of which guarantees `R6-MISMATCH` on the real `Walk3` referee), an omitted postselection condition in Line R3 that makes the stated circuit fail to distinguish `s = N/2` from `s = N/2 + 1`, an undefined `U_read` with a sign error in the `Y`-basis POVM, a misclassified non-cut `F_7` in Line R4, and **two inert plants (`P-C1` and `P-C3`)** that pass their gates GREEN (`M-CONTROL-CANNOT-FAIL`).

---

## MUST FIX

### 1. [Line R1] 4-grid generates `Q_8` (order 8, `ACC^0[2]`), NOT `2O` (order 48, `ACC^0[6]`); `<a, y, u4>` is the axis-only 8-grid
- **Location:** Lines 35, 38, 40, 98, 119.
- **Defect:** The stake claims the 4-grid (`m_a in {0, 8, 16, 24}` on the 32-grid) generates `2O` (`|G| = 48`) with derived series `48 -> 24 -> 8 -> 2 -> 1`, and identifies this with `<a, y, u4>`. Both statements are false:
  1. In `barrington2_ref.rs` (lines 587–600), `a = f([8, 0, 0])`, `y = f([0, 4, 0])`, and `u4 = f([0, 0, 4])`. Both `m_2 = 4` and `m_3 = 4` are **8-grid** indices, NOT in `{0, 8, 16, 24}`.
  2. Every mode on the actual 4-grid (`m_a in {0, 8, 16, 24}`, i.e. `k_a in {0, pi/2, pi, 3pi/2}`) evaluates in `U(k) = A B C B A` to an element of the **quaternion group `Q_8 = {+-I, +-i sigma_1, +-i sigma_2, +-i sigma_3}`** of order **8**, with derived series **`8 -> 2 -> 1`** (derived length 2, abelian quotients `4, 2`, inside `ACC^0[2]`).
  3. Meanwhile, the **axis-only 8-grid** `<a, y, u4>` generates `2O` (`|G| = 48`, derived series `48 -> 24 -> 8 -> 2 -> 1`, inside `ACC^0[6]`), whereas the **full 8-grid** (which includes off-axis mode `m = [4, 4, 4]` on the 32-grid, i.e., `k = (pi/4, pi/4, pi/4)`) already has `tr(U) = 2 cos^3(pi/4) = sqrt(2)/2` (not an algebraic integer), generating an infinite non-solvable dense subgroup of `SU(2)` (`NC^1`).
- **Fix:** State the exact three-tier hierarchy cleanly: (i) full 4-grid (`m_a in {0, 8, 16, 24}`) -> `Q_8` (`8 -> 2 -> 1`, `ACC^0[2]`); (ii) axis-only 8-grid `<a, y, u4>` -> `2O` (`48 -> 24 -> 8 -> 2 -> 1`, `ACC^0[6]`); (iii) full 8-grid (with `[4,4,4]`) and axis-only 16-/32-grid (`<a, y, x>`) -> dense non-solvable in `SU(2)` (`NC^1`). Update C0 and `R1-NC1-AND-ACC0` accordingly.

### 2. [Gate C1 / Plant P-C1] Inert plant (`M-CONTROL-CANNOT-FAIL`)
- **Location:** Lines 100–101.
- **Defect:** Gate C1 checks only `Tr(J) == 1`, `||Tr_2(J) - I_2 / 2||_max <= tol_short`, and `||J - J^dag||_max <= tol_short`. Plant `P-C1` feeds the non-CP Pauli-diagonal map `diag(e, 1, 1)` at `e = 0.5`. That map **is** Hermitian, trace-1, and trace-preserving (`Tr_2(J) = I_2/2`), so it passes all three checks of C1 GREEN and is **never convicted**.
- **Fix:** Add the complete-positivity check `min_eig(J) >= -tol_short` to C1 so that `P-C1` (`min_eig = -(1 - e)/4 = -0.125 < -tol_short`) actually turns C1 RED.

### 3. [Line R2 / Line R3] `U_read(n, g)` is undefined and `Y`-basis POVM signs are flipped
- **Location:** Lines 47, 56–57.
- **Defect:** `U_read(n, g)` is used in R2 and R3 without being defined in the stake. Under the repo convention (`PRIOR_ART.md` row C38) `U_read(n, g) = exp(-i g (n . sigma_A) (x) sigma_x^B) = cos(g) I (x) I - i sin(g) (n . sigma_A) (x) sigma_x^B`, the `Z`-basis Kraus operators match `K_0 = cos(g) I` and `K_1 = -i sin(g)(n . sigma_A)`, **but** the `Y`-basis (`|+i> = (|0> + i|1>)/sqrt(2)`, `|-i> = (|0> - i|1>)/sqrt(2)`) Kraus operators are `M_{+i} = (cos(g) I - sin(g)(n . sigma_A))/sqrt(2)` and `M_{-i} = (cos(g) I + sin(g)(n . sigma_A))/sqrt(2)`, giving:
  `E_{+i} = (1/2)(I - sin(2 g)(n . sigma_A))`, `E_{-i} = (1/2)(I + sin(2 g)(n . sigma_A))` — the **opposite** sign from line 57 (`E_{+-i} = (1/2)(I +- sin(2 g)(n . s_A))`).
- **Fix:** Explicitly define `U_read(n, g) = exp(-i g (n . sigma_A) (x) sigma_x^B)` with `e = cos(2 g)` and `|+-i> = (|0> +- i|1>)/sqrt(2)`, and fix line 57 to `E_{+-i} = (1/2)(I -+ sin(2 g)(n . s_A))`.

### 4. [Line R3] Aaronson `PostBQP = PP` gadget omits the initial oracle state and the `|0^n>` input-register postselection
- **Location:** Lines 58–60, 121.
- **Defect:** The stake describes the gadget as `H^(x n) + H_out + D_k = diag(2^{-k}, 1)` and conditions only on `flag` (`P_post(1 | flag)`, `P_Born(flag)`). Without specifying:
  1. the initial oracle state `|psi_0> = (1/sqrt(N)) sum_{x in {0,1}^n} |x> |f(x)>`, and
  2. **joint postselection on BOTH the `n`-qubit input register being `|0^n>` AND `flag = 1`** on the output register,
  tracing out the input register yields `rho_out = (1/2) [[1, (N - 2s)/N], [(N - 2s)/N, 1]]` after `H_out`, whose diagonal is `(1/2, 1/2)` independent of `s`; conditioning on `flag = 1` alone gives `P_post(1 | flag) = 1 / (1 + 2^{-2k}) != 0, 0.5` for **both** `s = N/2` and `s = N/2 + 1`.
  Only under the **joint** postselection event `E = (|0^n>, flag = 1)` do the exact staked numbers hold: `P_post(1 | 0^n, flag=1) = 0` at `s = N/2` vs `0.5` at `s = N/2 + 1`, and `P_Born(0^n, flag=1) = 2^{-(2n-2)} = 4^{-(n-1)}` (`1/64, 1/1024, 1/16384` at `n = 4, 6, 8`, and `2^{-(2n-1)}` at `s = N/2`).
- **Fix:** Explicitly state `|psi_0> = (1/sqrt(N)) sum_x |x>|f(x)>` and write `P_post(1 | 0^n, flag=1)` and `P_Born(0^n, flag=1)` in lines 58–60 and `R3-MEASUREMENT-ONLY-BQP`.

### 5. [Line R4 & Gate C3 / Plant P-C3] Inert plant (`M-CONTROL-CANNOT-FAIL`) AND `F_7` is NOT a cut of `F_0`
- **Location:** Lines 69, 104–105, 122.
- **Defect A (Inert plant):** Gate C3 checks ONLY `||U_s(k) U_s(k)^dag - I_2||_max <= tol_short` and `|det(U_s(k)) - 1| <= tol_short`. Plant `P-C3` drops the second `S_1(1)` from `F_0`, yielding `S_1(1) S_2(1) S_3(2) S_2(1)`. Because every `S_a(m)` is in `SU(2)`, their product is STILL an exact `SU(2)` matrix (`U U^dag = I_2`, `det = 1`). Thus `P-C3` passes C3 GREEN and is **never convicted**.
- **Defect B (`F_7` mislabelled as a cut):** `F_7 = S_1(1) S_2(1) S_3(1) S_1(1) S_3(1) S_2(1) S_1(1)` has total hop **3 half-cells (1.5 cells)** along axis 1 (breaking both `StraightLine.step12_cuts_one_walk` and the 1-cell/frame speed limit!). It is NOT a cut of `F_0` (`S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)`). Every true cut of `F_0` (e.g., splitting `S_3(2)` into `S_3(1) S_3(1)` as in `F_6`, or splitting outer steps on the quarter grid) gives the **same** free-walk unitary `F_0` (`step12_cuts_one_walk`); the 2,048 worlds differ in where reads/interactions sit, not in changing the free-walk total hop.
- **Fix:** (i) Add the dispersion/trace check `|tr(U_0(k)) - 2 cos k_1 cos k_2 cos k_3| <= tol_short` to C3 (so `P-C3` turns C3 RED), and (ii) replace `F_7` with a genuine quarter-grid 7-step cut of `F_0` (e.g., `S_1(1/2) S_1(1/2) S_2(1) S_3(1) S_3(1) S_2(1) S_1(1)` with `total hop = 2` on every axis, verifying it equals `F_0` identically), or explicitly label `F_7` as an off-weave deformed local walk rather than a cut of `F_0`.

### 6. [Line R5] Single-particle `[U, Q_3] = 0` does NOT collapse to `ACC^0[3]`
- **Location:** Lines 71, 75, 79, 123.
- **Defect:** Commuting with `Q_3 = diag(0, 1/3, 2/3)` forces `U` to be diagonal in the charge basis, which is the continuous abelian torus `U(1)^3`, NOT the finite group `Z_3`. For example, `U = diag(1, -1, 1)` satisfies `[U, Q_3] = 0` identically and computes `PARITY` (`MOD_2`), which by **Smolensky (1987)** is provably **outside `AC^0[3]`**; similarly, `diag(1, e^{i pi/n}, 1)` computes `MAJ_n` (`TC^0`-complete). Branching programs over diagonal `Q_3`-conserving unitaries sit in `ACC^0[3]` **only** when the gate set is further restricted to the finite subgroup `Z_3 = {I, exp(2 pi i Q_3), exp(4 pi i Q_3)}` (cube roots of unity); over general `U(1)^3` gates they are abelian (no Barrington commutator AND gate) and sit in `TC^0` (for polynomial-precision phases), not `ACC^0[3]`.
- **Fix:** Distinguish clearly between (i) arbitrary `Q_3`-conserving single-particle unitaries `U(1)^3` (abelian, `[U_1, U_2] = 0`, no Barrington AND gate, inside `TC^0` at bounded precision), and (ii) the finite `Z_3` subgroup `<exp(2 pi i Q_3)>` (which sits in `ACC^0[3]`). Also clarify that `Q_tot = Q_A (x) I + I (x) Q_B` is conserved **additively** (not mod 1, where `|2/3, 2/3>` would make the `1/3 mod 1` sector 3-dimensional instead of 2-dimensional).

### 7. [Line R6] Sublattice parity zeroes `d in {1, 3}` at `T = 4`, guaranteeing `R6-MISMATCH`
- **Location:** Lines 87–89, 124.
- **Defect:** `Walk3::new()` sets `cycle = false`, so every frame applies `F_0 = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)`. Because `S_3(2)` is the **only** `z`-shift and moves every component by `+2` or `-2` half-cells (`+-1` cell) per frame (never `0`), after `T` frames every nonzero site satisfies the exact sublattice parity invariant:
  `Delta(z / 2) === T (mod 2)`.
  Therefore, at the staked `T = 4` (even), perturbations at `(32, 32, 32 + 2 d)` for **`d = 1` and `d = 3` produce `0.000e0` EXACT amplitude at `(32, 32, 32)`**! The staked branch `R6-LIGHTCONE-POLY-BOUND` (line 124) requires `> 1e-6` for ALL `d in {1, 2, 3, 4}`, so it is **guaranteed to fire `R6-MISMATCH`**. Furthermore, line 87 does not specify `cycle` (`false` vs `true`) or which spinor component (`u_re` vs `d_re`) is perturbed, and line 89 contains an unresolved speculative question mark (`|u| = 1/16 = 0.0625`?).
- **Fix:** Specify `Walk3::new()` (`cycle = false`) and the exact perturbed component (e.g., `u_re = 1.0` at `(32, 32, 32 + 2 d)`), remove the `?` guess on line 89, and stake the exact parity-respecting light-cone signature at `T = 4`:
  - `d in {5, 6}` (`d > T`): `0.0` exact (outside light cone);
  - `d in {1, 3}` (`d <= T`, odd `d !== T mod 2`): `0.0` exact (sublattice parity of `S_3(2)`);
  - `d in {2, 4}` (`d <= T`, even `d === T mod 2`, including the exact light-cone front `d = T = 4`): strictly nonzero (`> 1e-6`) at `(32, 32, 32)`.

---

## SHOULD FIX

1. **[Derived tolerances — Line 93 vs Lines 108, 121, 123, 124]:**
   - `1/3` in `J_3 / 3` and `sqrt(6)` in `(1, 1, -2)/sqrt(6)` are **not** representable in `Cyc<32>` / `Cyc<8>` (whose ring is `Z[zeta][1/2]`, denominators `2^e` only). Do not list `J_3/3` under `Cyc<32>`/`Cyc<8>` exact checks; either verify the integer identity `J_3^2 = 3 J_3` and `J_3 v = 0` on integer vectors `(1, -1, 0), (1, 1, -2)` in exact `i64`/`ℚ`, or state `f64` with `tol_short = 1e-12`.
   - Gate `C5` uses `1e-10` (line 108) and `R6` uses `> 1e-6` (line 124) without deriving either in the "Derived tolerances" section (`Walk3` at `T = 4` is exact dyadic, so `|norm - 1| <= tol_short = 1e-12` holds with `0.0` error).
   - Line 93 claims `R3 P_post` uses `0` tolerance, while line 121 tests it against `tol_short = 1e-12`. Align the two.
2. **[Gate C2 — Line 102–103]:** Specify the angle `g` used in C2 and P-C2 (e.g., `g = acos(29/35)/2` or `g = pi/4`). If `g = 0`, `3 sin^2 g = 0` and P-C2 fails to trip. Also consider adding a plant on the Aaronson `PostBQP` gadget itself (e.g., dropping the `|0^n>` projection or setting `D_k = I_2`) so that R3's decisive witness is also gate-guarded.
3. **[Line R1 — Converse upper bound, Line 39]:** Clarify that a balanced binary product tree evaluates a polynomial-length product in `O(log n)` depth (`NC^1`) directly over a **finite** group (constant-size multiplication table per node); over an infinite `SU(2)` matrix subgroup in `Z[zeta][1/2]`, exact entries grow to `O(n)` bits (or `O(log n)` bits for bounded-error `1-QBP`), so the `NC^1` upper bound comes from Barrington's finite-group equivalence / bounded-error `1-QBP` rather than naive constant-depth matrix multiplication.
4. **[Line R4 — `4^3` momentum grid, Line 69]:** Do not use `k_a = 2 pi m_a / 4` (`{0, pi/2, pi, 3pi/2}`) for the `64` momenta, because on that grid `U_0(k) in Q_8` and `cos k_1 cos k_2 cos k_3 = 0` on 56 of 64 points. Specify a non-degenerate `4^3` midpoint grid `k_a = 2 pi (j_a + 1/2) / 4` (or an asymmetric offset grid) so every momentum tests generic `SU(2)` conjugacy.
5. **[Spine witnesses — Lines 7–19]:** Add `CIRISHolon.StraightLine.step12_cuts_one_walk` (directly proves the 2,048 cuts and conjugate shifts of R4) and `CIRISHolon.Locks.{J_sq, J_even, J_zero_sum, J_is_read, rate_rank_one}` (directly prove the rank-1 read of R5). Remove or justify `CIRISHolon.Locks.antiparticle_frame`, which is listed on line 19 but never referenced in R1–R6.
6. **[CLAUDE.md wording — Lines 3, 27, 89]:** Remove the speculative `?` in line 89; consider replacing "resource settings" (lines 3, 27) with "resource regimes" (as in line 1 and 33) to avoid any collision with `CLAUDE.md`'s rule against writing "setting" for the frame.

---

## NOTES

- **Choi normalization (R2):** Consistently uses the normalized Bell state `|Phi+> = (|00> + |11>)/sqrt(2)`, giving `Tr(J) = 1`, `Tr_2(J) = I_2 / 2`, eigenvalues `{(1+e)/2, (1-e)/2, 0, 0}` for `R_n(e)`, and `-(1-e)/4 = -0.125` at `e = 0.5` for `diag(e, 1, 1)` (half of `PRIOR_ART.md` row C41's unnormalized `-(1-e)/2`). Algebraically consistent once C1 actually checks `min_eig(J)`.
- **Makhlin invariants & `Q_tot = 1/3` dual-rail encoding (R5):** On `{|0_L> = |1/3, 0>, |1_L> = |0, 1/3>}`, `U_ent = exp(-i (pi/4) Z_{L,1} (x) Z_{L,2}) = K(pi/4)` commutes with additive `Q_tot` identically and has exact Makhlin invariants `(G_1, G_2) = (0, 1)` (`C_max = 1`).
- **Branch exhaustiveness & `K-GATE`:** Every line R1–R6 has a top branch and a complementary `*-MISMATCH` fallback, gated by `K-GATE`, so exactly one branch fires per line.
- **Instrument-of-record justification:** Citing the mandate's cyclotomic-arithmetic rule for using Rust exact referee (`barrington4_ref.rs`) while reusing bit-for-bit WASM-gated `Walk3` (Tier S1) and `barrington2_ref` (Tier B2) is clean and compliant.
- **Prior art citations:** All cited papers (Barrington 1989; Barrington & Thérien 1988; Ablayev, Moore & Pollett 2002; Aharonov, Kitaev & Nisan 1998; Abrams & Lloyd 1998; Aaronson 2005; Bacon et al. 2000; Kempe et al. 2001; Kitaev, Mayers & Preskill 2004; Furst, Saxe & Sipser 1984; Håstad 1986; Bravyi, Gosset & König 2018; Fujiwara & Algoet 1999; King & Ruskai 2001; Kraus 1983; Stinespring 1955) are accurately attributed; add Smolensky (1987) if citing `MOD_2 notin AC^0[3]` in R5.

---

## Numeric checks (off-staked)

All numerical checks were run strictly **off** the staked parameter points (`e = 0.37`, `n_vec = (1/3, 2/3, 2/3)`, `n in {3, 5}`, `k = (0.31, 0.73, 1.19)`, `L = 16`, `T in {2, 3, 5}`, plus off-staked 3-grid):

1. **R1 group closures & derived series:**
   - Full 4-grid (all 64 modes `k_a in {0, pi/2, pi, 3pi/2}`): `|G| = 8` (`Q_8`), derived series `[8, 2, 1]`.
   - Axis-only 8-grid `<a, y, u4>`: `|G| = 48` (`2O`), derived series `[48, 24, 8, 2, 1]`.
   - Full 8-grid (adding diagonal `[1, 1, 1]`): `tr(U) = 0.707106781187 = 1/sqrt(2)`, cap-100 BFS -> `None` (infinite).
   - Off-staked 3-grid (27 modes): `tr(U([1,1,1])) = -0.25`, cap-100 BFS -> `None` (infinite).
2. **R2 Choi / Stinespring / P-C1 at off-staked `e = 0.37`, `n = (1/3, 2/3, 2/3)`:**
   - `J(R_n(0.37))`: eigenvalues `[-1.70e-16, 4.49e-17, 0.315, 0.685]` (exact `0, 0, (1-e)/2, (1+e)/2`), `Tr(J) = 1.0`, `||Tr_2(J) - I_2/2||_max = 0.0`.
   - Stinespring partial trace error: `1.11e-16`.
   - Non-CP `diag(0.37, 1, 1)`: `min_eig = -0.157500 = -(1 - 0.37)/4`, while `Tr(J) = 1.0`, `||Tr_2(J) - I_2/2||_max = 0.0`, `||J - J^dag||_max = 0.0` — confirming `P-C1` passes C1 GREEN as written.
   - `Y`-basis POVM at `e = 0.37`: `||E_{+i} - (I - sin(2g) n.s)/2||_max = 1.11e-16`, `||E_{-i} - (I + sin(2g) n.s)/2||_max = 2.22e-16` — confirming the sign flip in line 57.
3. **R3 Aaronson `PostBQP` gadget at off-staked `n in {3, 5}` (`k = n - 1`):**
   - `n = 3`: joint `(|0^n>, flag=1)` gives `P_post = 0.0` (NO, `P_Born = 1/32 = 0.03125`) vs `P_post = 0.5` (YES, `P_Born = 1/16 = 0.0625 = 4^{-2}`). Conditioning on `flag = 1` alone gives `P_post = 0.941176` for BOTH NO and YES.
   - `n = 5`: joint `(|0^n>, flag=1)` gives `P_post = 0.0` (NO, `P_Born = 1/512 = 0.001953125`) vs `P_post = 0.5` (YES, `P_Born = 1/256 = 0.00390625 = 4^{-4}`). Conditioning on `flag = 1` alone gives `P_post = 0.996109` for BOTH NO and YES.
4. **R4 cyclic starts, `P-C3`, and `F_7` at off-staked `k = (0.31, 0.73, 1.19)`:**
   - `F_0` trace error vs `2 cos k_1 cos k_2 cos k_3`: `1.11e-16`.
   - `P-C3` (drop second `S_1(1)`): `||U U^dag - I||_max = 2.22e-16`, `|det(U) - 1| = 1.11e-16` (passes C3 GREEN!), while `|tr(U) - 2 c_1 c_2 c_3| = 0.019762`.
   - `F_7`: `|det - 1| = 1.14e-16`, `tr(F_7) = 0.426986 != tr(F_0) = 0.527500` (not a cut of `F_0`).
5. **R5 `Q_3` commutator & `Q_tot` eigenspaces:**
   - `U_mod2 = diag(1, -1, 1)`: `||[U_mod2, Q_3]||_max = 0.0`, yet computes `MOD_2 notin AC^0[3]`.
   - Additive `Q_tot = Q_A (x) I + I (x) Q_B`: eigenvalue `1/3` has multiplicity **2** (`{|1/3,0>, |0,1/3>}`).
   - Mod-1 `Q_tot`: eigenvalue `1/3 mod 1` has multiplicity **3** (`{|1/3,0>, |0,1/3>, |2/3,2/3>}`).
6. **R6 `Walk3` light cone at off-staked `L = 16`, `T in {2, 3, 5}`:**
   - `T = 2, cycle = False`, `z`-axis `(C, C, C + 2 d)`: `d = 1 -> 0.000000e+00`, `d = 2 -> 1.250000e-01`, `d = 3, 4 -> 0.0`.
   - `T = 2, cycle = False`, `x`-axis `(C + 2 d, C, C)`: `d = 1 -> 0.000000e+00`, `d = 2 -> 1.767767e-01`, `d = 3, 4 -> 0.0`.
   - `T = 3, cycle = False`, `z`-axis `(C, C, C + 2 d)`: `d = 1 -> 3.750000e-01`, `d = 2 -> 0.000000e+00`, `d = 3 -> 1.250000e-01`.
   - `T = 5, cycle = False`, `z`-axis `(C, C, C + 2 d)`: `d = 1 -> 2.656250e-01`, `d = 2 -> 0.000000e+00`, `d = 3 -> 2.343750e-01`.
   - Confirms exact sublattice parity `Delta(z/2) === T (mod 2)` for `cycle = False`, proving `d in {1, 3}` are identically `0.0` at staked `T = 4`.
