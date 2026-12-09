# BARRINGTON-5 Blind Adversarial Review

**Target:** `conformance/omega/BARRINGTON5_STAKE.md` (DRAFT 2026-12-08)  
**Verdict:** **DO NOT FREEZE**

All 10 cited Lean spine witnesses exist verbatim, all six planted faults (`P-D0a`, `P-D0b`, `P-D1`, `P-D2a`, `P-D2b`, `P-D3`) are active and non-inert, the core algebraic identities (`Tr(F_0^2) = -49,152`, `Q_8` `24/64` and `4,096/4,096`, `2O` `[48,24,8,2,1]`, `S_4(E_{12}, E_{22}, E_{23}, E_{33}) = +E_{13}`, `S_vN = 1.5` bits, `#3SAT` Born gaps) check out exactly, and `CLAUDE.md` hedge-word and duration rules are clean. However, five **MUST FIX** defects (a false `AC^0` complexity claim for `T mod 96`, a citation misattribution for `BQP subseteq AWPP`, an internal `tol_short` vs `tol_trace` contradiction plus a units error in its derivation, an inverted Natural Proofs formulation, and an under-specified steady-state baseline for `U(T)`) must be corrected before freezing.

---

## MUST FIX

### 1. False complexity placement: `T mod 96` is NOT in `AC^0` for binary `T`
- **Location:** `BARRINGTON5_STAKE.md` Line 62 (`inside AC^0 in T`) and Line 72 (`AC^0 mod 96 on the returning subspace`).
- **Defect:** `96 = 32 * 3` is divisible by `3`. Under standard binary encoding of `T`, computing `T mod 96` computes `T mod 3`, which reduces `MOD_3` to `T mod 96`; by Furst–Saxe–Sipser (1984), Ajtai (1983), Håstad (1986), and Smolensky (1987), `MOD_3 notin AC^0`. Thus `T mod 96` is **not** in `AC^0` for binary `T` (it is in `ACC^0[3] subseteq TC^0 subseteq NC^1`, or `REG`, an `O(1)`-state DFA; it is in `AC^0` only when `T` is encoded in unary).
- **Fix:** Replace `inside AC^0 in T` (Line 62) and `AC^0 mod 96` (Line 72) with `O(1)-period finite-state (ACC^0[3] in binary T, AC^0 in unary T; inside NC^1)`.

### 2. Citation misattribution: `BQP subseteq AWPP` is Fortnow & Rogers (1999), not Fenner, Green, Homer & Pruim (1999)
- **Location:** `BARRINGTON5_STAKE.md` Line 66 and Line 148.
- **Defect:** Line 66 and Line 148 attribute `BQP subseteq AWPP subseteq PP subseteq P^{#P}` to Fenner, Green, Homer & Pruim (1999) (*Proc. R. Soc. A* 455, 3953). That paper proved `NQP = co-C_=P` (exact non-zero acceptance amplitude), not `BQP subseteq AWPP`. The inclusion `BQP subseteq AWPP` was proved by **Fortnow and Rogers (1999)** (*J. Comput. Syst. Sci.* 59, 240, building on Adleman, DeMarrais & Huang 1997, *SIAM J. Comput.* 26, 1524, who proved `BQP subseteq PP`).
- **Fix:** Credit Fortnow and Rogers (1999) (and Adleman, DeMarrais & Huang 1997) for `BQP subseteq AWPP subseteq PP subseteq P^{#P}` in Lines 66 and 148. If Fenner, Green, Homer & Pruim (1999) is kept, cite it specifically for `NQP = co-C_=P` (contrasting exact-amplitude non-zero detection with Born sampling).

### 3. Internal tolerance contradiction (`tol_short` vs `tol_trace`) and units error in `tol_trace` derivation
- **Location:** `BARRINGTON5_STAKE.md` Line 70 (`within tol_short`) vs Line 104 (`tol_trace = 1e-8`), Line 115 (`<= tol_trace`), and Line 134 (`<= tol_trace`).
- **Defect:**
  1. Line 70 requires the 32,768-mode `Tr(F_0^T)` sum to match the 1D-factored value within `tol_short` (`1e-12`), directly contradicting Line 104 (which derives `tol_trace = 1e-8` because the sum error exceeds `1e-12`), Gate D1 (Line 115), and Branch N2 (Line 134).
  2. Line 104 writes `|Tr| <= 65,536: relative 32768 * 16 * u * 2 = 1.16e-10`, mislabelling an **absolute** bound as "relative" (`32768 * 2 = 65536` is `sum_m |Tr(U(m)^T)|`, so `65536 * 16 * u = 1.16e-10` is an absolute error bound, not relative; multiplying `1.16e-10` by `65,536` would give `7.6e-6 > 1e-8`). Moreover, for naive `f64` summation over `N = 32,768` terms of magnitude `<= 2`, Higham's worst-case absolute bound is `N * u * 65536 = 2.38e-7 > 1e-8`, whereas compensated (Kahan) or pairwise summation keeps summation error `<= O(log N * u * 65536) ~ 1e-10 << 1e-8`.
- **Fix:** Change `tol_short` to `tol_trace` in Line 70. In Line 104, change `relative` to `absolute` and specify compensated (Kahan) or pairwise summation for the 32,768-mode `Tr(F_0^T)` sum so `tol_trace = 1e-8` is rigorously derived.

### 4. Inverted Natural Proofs statement in Section N4
- **Location:** `BARRINGTON5_STAKE.md` Line 99.
- **Defect:** Line 99 states: *"Any Boolean-function property derived from local walk invariants (finite commutator depth, rank-1 `J_3`, light-cone radius, periodic return mod `96`) is constructive (`2^{O(n)}` from truth table) and large (holds for almost all random Boolean functions)"*. This is logically inverted: *having* finite commutator depth, rank-1 structure, bounded light-cone radius, or periodic return holds for almost **no** random Boolean functions. It is the **complementary lower-bound property** (e.g., *not* computable by bounded commutator depth / local walk invariants, or having high complexity under such invariants) that is large (holds for almost all random Boolean functions) and constructive (`poly(2^n)` from truth table).
- **Fix:** Reword Line 99 to state that any *lower-bound property separating hard Boolean functions from* local walk invariants (finite commutator depth, rank-1 `J_3`, light-cone radius, periodic return mod `96`) is constructive (`2^{O(n)}` from the truth table) and large (holds for almost all random Boolean functions), so assuming subexponentially secure PRFs in `P/poly` (or `NC^1`/`TC^0`) it cannot prove `P/poly` lower bounds.

### 5. Under-specified baseline for cumulative upkeep `U(T)` in Line N1
- **Location:** `BARRINGTON5_STAKE.md` Lines 50, 52, and 133.
- **Defect:** Lines 50, 52, and 133 require `U(100)/U(10) = 10.0` and `U(1000)/U(100) = 10.0` within `tol_short` (`1e-12`), but do not explicitly state that `U(T)` is summed over `T` held beats **starting from the 4,000-beat steady state**. If an implementer sums `rent` from beat `t = 0` (starting from `f = n`, `rho = 1`), the initial transient makes `U(100)/U(10) != 10.0` and triggers a guaranteed `N1-MISMATCH`.
- **Fix:** Explicitly specify in Lines 50, 52, and 133 that `U(T)` is the cumulative rent summed over `T` additional held beats starting from the 4,000-beat steady state.

---

## SHOULD FIX

### 1. 2-SAT formula mislabelled as "3-SAT" and scratch qubit mapping implicit
- **Location:** `BARRINGTON5_STAKE.md` Lines 53, 112, and 133.
- **Defect:** `phi(x_0, x_1, x_2) = (x_0 OR x_1) AND (NOT x_0 OR x_2)` has 2 literals per clause: it is a **2-SAT (2-CNF)** formula (solvable in `NL subseteq P`), not a 3-SAT formula. Calling a 2-CNF formula "3-SAT" in a P-vs-NP stake invites unnecessary criticism. In addition, the mapping `q_3 = x_0 OR x_1`, `q_4 = NOT x_0 OR x_2`, `q_5 = q_3 AND q_4` is left implicit, and Branch N1 (Line 133) does not state a tolerance for the uncomputation contrast `1.5` bits.
- **Fix:** Label `phi` accurately as a 3-variable 2-CNF SAT verifier (noting Bennett's theorem applies identically to any deterministic verifier, including 3-SAT) — or use a genuine 3-CNF clause if desired (recomputing the exact `S_vN` if changed). Explicitly state `q_3 = x_0 OR x_1`, `q_4 = NOT x_0 OR x_2`, `q_5 = q_3 AND q_4`, and add `|S_vN_no_uncomp - 1.5| <= tol_short` to Branch N1.

### 2. Enforce shared `S_4` code path between Gate D2 and Plant P-D2a (`M-PLANT-OBS`)
- **Location:** `BARRINGTON5_STAKE.md` Lines 118–119.
- **Defect:** Gate D2 evaluates `S_4(a, y, x, c) == 0` on `2x2` `Mx<32>` matrices, while Plant P-D2a evaluates `S_4` on `3x3` matrix units `(E_{12}, E_{22}, E_{23}, E_{33})`. If implemented via two separate functions, P-D2a would not exercise D2's actual `S_4` permutation-and-sign loop.
- **Fix:** State explicitly in Gate D2 / P-D2a that both `2x2` and `3x3` evaluations must call the same generic `S_4` signed-permutation evaluator (parameterized by matrix mul/add/sub).

### 3. Edge-case clarifications in Line N2 (`P = 1` empty `min`, floating-point `0` at odd `T`, `s` values at `n = 6, 8`)
- **Location:** `BARRINGTON5_STAKE.md` Lines 69, 70, 71, and 134.
- **Defect:**
  - At `P = 1` (4 modes), the range `1 <= q < P` is empty; clarify that `min_{1 <= q < P} ||U(m)^q - I_2||_max > 0.1` applies to `P >= 2` (vacuously satisfied for `P = 1`) so an implementer does not initialize `min = 0.0`.
  - Line 134 writes `(exact 0 at odd T)`; clarify that the 1D-factored sum is exact `0.0` while the 32,768-mode `f64` sum matches `0.0` within `tol_trace`.
  - Line 134 tests `n in {4, 6, 8}` phase-oracle amplitudes `<0^n| U_f |0^n> = 1 - 2 s / N` without specifying which `s` values are tested at `n = 6, 8` (Line 71 specifies `s in {0, 1, 3, 7, 8}` only at `n = 4`).
- **Fix:** Clarify `P >= 2` for `min_{1 <= q < P}`, specify `|Tr_sum(F_0^T) - 0.0| <= tol_trace` at odd `T in {1, 3}`, and state `s in {0, 1}` (or `s in {0, 1, 3, 7, 8}`) for `n in {6, 8}`.

### 4. Clarify unary `T` for `O(T^2)` / `GapL` in Line N2
- **Location:** `BARRINGTON5_STAKE.md` Lines 65 and 72.
- **Defect:** Computing `Tr(F_0^T)` in `O(T^2)` arithmetic operations places it in `P` / `GapL` when `T` is in **unary** (walk step count `T = poly(n)`), not binary `T`.
- **Fix:** Add `(for unary T, i.e., T = poly(n) steps)` in Line 65.

### 5. Clarify `CIRISHolon.Periods.Census32` status in Lean
- **Location:** `BARRINGTON5_STAKE.md` Lines 13, 20, and 25.
- **Defect:** `Periods.lean` explicitly marks `Census32` as `STATED` (`def Census32 : Prop`, kernel proof `periods_32` owed; established numerically in exact `Z[zeta_32]` by `periods32_census.rs` / `PERIODS32_CENSUS_RUN.txt`).
- **Fix:** Note `(stated Prop in Periods.lean; exact-arithmetic referee PERIODS32_CENSUS_RUN.txt)` in Line 25 so Lean-proved vs Lean-stated items remain cleanly distinguished.

### 6. Optional second plant for Gate D1 (`Tr_sum(F_0^2)`)
- **Location:** `BARRINGTON5_STAKE.md` Lines 115–116.
- **Defect:** Gate D1 checks both the `PERIODS-32` census and `|Tr_sum(F_0^2) - (-49152.0)| <= tol_trace`, while Plant P-D1 only perturbs the `PERIODS-32` census. D1 already has an active plant (satisfying `CLAUDE.md` step 5), so this is non-blocking, but a `P-D1b` (e.g., evaluating `T = 1` instead of `T = 2`, giving `0.0` vs `-49152.0`) would also cover the trace half of D1.
- **Fix:** Optionally add `P-D1b` to exercise the `Tr_sum(F_0^2)` check in D1.

---

## Verified Clean

1. **Lean spine witnesses (10/10 exact matches):**
   - `CIRISHolon.StraightLine.frame_zero` (`StraightLine.lean:153`)
   - `CIRISHolon.StraightLine.step3_thirds` (`StraightLine.lean:661`)
   - `CIRISHolon.StraightLine.step12_cuts_one_walk` (`StraightLine.lean:1877`)
   - `CIRISHolon.OffsetWalk.speed_bound` (`OffsetWalk.lean:132`)
   - `CIRISHolon.Periods.hasPeriod_iff` (`Periods.lean:53`)
   - `CIRISHolon.Periods.phase_period_iff` (`Periods.lean:112`)
   - `CIRISHolon.Periods.Census32` (`Periods.lean:151`, `Prop` definition)
   - `CIRISHolon.Read.read_contracts` (`Read.lean:161`)
   - `CIRISHolon.Locks.rate_rank_one` (`Locks.lean:106`)
   - `CIRISHolon.Budget.lipDependsWithin_comp` (`Budget.lean:110`)
2. **`RENT-CUT-1` numbers and tolerances:** Verified against `RENT_CUT1_RUN.txt`, `RENT_CUT1_RESULTS.md`, and `examples/rent_cut1.rs`: `rho_ss = 0.113704892949`, `rent = 8.952475828795e-3`, `rent / rho_ss = 0.078734306...` (`|r - 0.07873431| = 3.7e-9 <= 1e-6`), first-beat loss identity `1 - cut[1]/rho_ss == rent/rho_ss` holds to `~1e-16 <= tol_short`.
3. **Bennett 6-qubit verifier math:** Truth table of `(x_0 OR x_1) AND (NOT x_0 OR x_2)` has exact `4` satisfying inputs `{010, 011, 101, 111}` and `4` falsifying inputs. Without uncomputation, `(q_3, q_4)` has exact distribution `{(0,0): 0, (0,1): 1/4, (1,0): 1/4, (1,1): 1/2}` and reduced density matrix `rho_{3,4}` is diagonal with eigenvalues `{1/2, 1/4, 1/4, 0}`, giving `S_vN = 1.5` bits exact; with uncomputation, `rho_{3,4} = |00><00|` and `S_vN = 0` bits.
4. **`PERIODS-32` census and `U(m)^P = +I_2`:** Verified against `PERIODS32_CENSUS_RUN.txt`, `examples/periods32_census.rs`, `frames_exact.rs`, and `Periods.lean`. Counts `4, 4, 48, 5768, 48, 48, 96, 192` sum to `6,208` returning + `26,560` non-returning = `32,768`. Because `U(m) in SU(2)` has eigenvalues `e^{+- i omega}` and `Periods.hasPeriod_iff` defines `P * omega = 2 pi a` (`gcd(a, P) = 1`), `U(m)^P = +I_2` and `U(m)^{96} = +I_2` (`lcm = 96`) hold with `+I_2` (no spinor `-I_2` sign slip). For all `P <= 32` and `1 <= q < P`, `||U(m)^q - I_2||_max >= sin(pi/16) / sqrt(2) = 0.13795 > 0.1`.
5. **1D Chebyshev trace factorization:** `Tr(F_0^T) = 2 sum_{r=0}^T a_{T,r} [S_L(r)]^3` with `S_L(r) = 0` (odd `r < L`) and `S_L(r) = L * 2^{-r} * binom(r, r/2)` (even `r < L`) is algebraically exact. At `T = 2, L = 32`: `2 * (2 * 16^3 - 32^3) = 2 * (8192 - 32768) = -49,152` exact; odd `T in {1, 3}` vanish identically.
6. **`#3SAT` phase-oracle formulas:** `<0^n| H^(x n) O_f H^(x n) |0^n> = 1 - 2 s / 2^n` exact; at `n = 4`, `s = 0 -> 1.0`, `s = 1 -> 0.875`. Born gap `P_Born(0^n | s=0) - P_Born(0^n | s=1) = 4/N - 4/N^2` equals `15/64 = 0.234375` (`n = 4`), `63/1024 = 0.0615234375` (`n = 6`), `255/16384 = 0.01556396484375` (`n = 8`) exact.
7. **Line N3 commutator and `BARRINGTON-1` counts:**
   - `Q_8`: `40/64` commuting pairs (`+I_2`), `24/64` non-commuting pairs (`-I_2`), `4,096/4,096` depth-2 nested commutators equal `+I_2`, `0/8` elements of order `3` -> `AC^0[2] = ACC^0[2]`, cannot compute `MOD_3` (Barrington–Thérien 1988; Razborov 1987; Smolensky 1987).
   - `2O`: derived series `[48, 24, 8, 2, 1]`, `4/4` commutators in `G^(3)` equal `I_2` -> `ACC^0[6]`.
   - `nand_tree(d, 0)` lengths `6 * 4^d - 5 = 19, 91, 379` for `d = 1, 2, 3` (`4, 16, 256` inputs), verified against `frames_exact.rs` and `BARRINGTON1_RESULTS.md`.
   - Amitsur–Levitzki (1950): `S_4 == 0` on `M_2(C)` (PI-degree `2`, minimal identity degree `4`).
8. **All 6 planted faults verified active (no `M-CONTROL-CANNOT-FAIL`):**
   - `P-D0a`: omitting uncomputation gives `S_vN = 1.5 > tol_short` -> D0 RED.
   - `P-D0b`: `a = 0.0` in `RENT-CUT-1` gives `rho_ss < 1e-6` (`!= 0.113704892949`) -> D0 RED.
   - `P-D1`: flipping `P = 3` cosine `-4 -> +4` gives `48 + 48 = 96` disagreements -> D1 RED.
   - `P-D2a`: `S_4(E_{12}, E_{22}, E_{23}, E_{33})` has unique non-zero chain `(1,2,3,4)` with sign `+1`, yielding `+E_{13} != 0` -> D2 RED.
   - `P-D2b`: replacing `a` by `id` in `nand_tree(2, 0)` cancels inside the `d = 1 -> d = 2` commutator (`[-a, -b] = [a, b] = c`), but the outer `not` maps `I_2 -> c^{-1} = -c != c`, breaking all `7/16` TRUE inputs (`9/16 < 16/16`) -> D2 RED.
   - `P-D3`: dropping the second `H^(x 4)` gives `<0^4| O_f H^(x 4) |0^4> = +-0.25` (`err = 0.75` at `s = 0`, `0.625` or `1.125` at `s = 1`) -> D3 RED.
9. **Staked branches:** Mutually exclusive and exhaustive on all three lines (`N1`, `N2`, `N3`) with exact top-to-bottom evaluation and fallback `MISMATCH` branches.
10. **Relativization and Algebrization rows (Section N4):** Both barrier arguments are accurate.
11. **`CLAUDE.md` compliance:** Zero hedge words, no duration estimates, honest P-vs-NP placement, instrument-of-record justification consistent with `BARRINGTON-4`, `M-SCREEN-SCOPE-UNSTATED` satisfied.
