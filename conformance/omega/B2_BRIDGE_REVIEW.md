# B2-BRIDGE stake: blind adversarial review

Target: `conformance/omega/B2_BRIDGE_STAKE.md` (DRAFT 2026-12-08, commit `1f771314`).
Checked against `CLAUDE.md`, `PRIOR_ART.md`, `CAMPAIGNS.md` (#341, "The walk as a computer, past BARRINGTON-1"), `engine/kernel/SPEC*.md`, `engine/kernel/src/{00_memory,60_walk3,80_exact3,a0_read1r,b0_loop1}.wat`, `engine/kernel/b2/85_barrington2.wat`, `engine/crates/holon-closure/src/{barrington2_ref,frames_exact}.rs`, `engine/crates/holon-qasm/src/{lib,qasm,magic}.rs`, `engine/crates/holon/src/stabrank.rs`, and the 12 cited Lean spine witnesses. All numerical checks were executed strictly off the staked parameter points.

## Verdict

**DO NOT FREEZE**

Six MUST FIX defects block freeze: a corrupted SHA-256 entry in the frozen baseline table that breaks Gate B0 immediately, a swapped `y`/`y^dag` conjugation in `U_read(e_3, pi/4)` that produces `U_read(e_3, -pi/4)`, two inert QVM mutation plants in P-B4 (`M-CONTROL-CANNOT-FAIL` / `M-PLANT-SECTOR`), a false landing observable in PL3 (`0.0` actual error vs `0.5` claimed, `M-PLANT-OBS`), an undefined generator set `G_1` (including `h_w`, absent from BARRINGTON-2), and an undefined estimator `g_S1R_meas(T)` in Line L2's branch condition.

## MUST FIX

1. **Wrong SHA-256 digest for `engine/kernel/pins4.sha256` (Line 44).**
   - Line 44 lists `6a5c1a57ef1175534573fb07f5bb787b015854fe497ab3d0e124f360d501bbe6`.
   - The actual SHA-256 of `engine/kernel/pins4.sha256` is `6a5c1a57ef1175534573fb07f5bb787b815854fe497ab3d0e124f360d501bbe6` (single-nibble typo: `0` instead of `8` at hex position 32).
   - As written, Gate B0 fails RED on the frozen baseline. (All other 24 SHA-256 entries in lines 30–54 match.)

2. **Swapped `y` / `y^dag` in `U_read(e_3, pi/4)` QVM realization (Line 89).**
   - Line 89 writes `U_read(e_3, pi/4) = (I (x) y^dag) K(pi/4) (I (x) y)`.
   - With `y = U(0, 4, 0) = exp(-i (pi/4) s_2)`, `y s_3 y^dag = +s_1` and `y^dag s_3 y = -s_1` (`BARRINGTON2_STAKE.md` lines 54–56). Therefore `(I (x) y^dag) K(g) (I (x) y) = exp(+i g s_3 (x) s_1) = U_read(e_3, -g) = U_read(e_3, g)^dag`, not `U_read(e_3, +g)`.
   - Fix: change to `U_read(e_3, pi/4) = (I (x) y) K(pi/4) (I (x) y^dag)`.

3. **Two inert mutation plants in P-B4 (`Mutation::TableauCxPhase` on `K(pi/4)` and `Mutation::MagicSCross` on `W(y)`, Line 155; violates `M-CONTROL-CANNOT-FAIL` and `M-PLANT-SECTOR`).**
   - **`Mutation::TableauCxPhase` on `K(pi/4)`:** In `engine/crates/holon-qasm/src/lib.rs` lines 450–453, `TableauCxPhase` drops `x[i][c] & z[i][t] & (x[i][t] ^ z[i][c] ^ true)` inside `Tableau::apply(Gate::Cx(c, t))`. Because `K(pi/4)` (`s q[0]; s q[1]; h q[1]; cx q[0],q[1]; h q[1];`) contains only one `cx` gate, on every product input (`|00>, |01>, |10>, |11>, |++>, |+0>`) each tableau row prior to `cx(0, 1)` is supported on at most one qubit, so `x[i][0] & z[i][1]` is identically `false` for all rows `i`. The mutation has zero effect on `K(pi/4)` for any product input.
   - **`Mutation::MagicSCross` on `W(y)`:** In `engine/crates/holon-qasm/src/magic.rs` lines 346–364, `MagicSCross` drops the pairwise `J_{ab} ^= 1` loop in `Affine::s(q)`, which executes only when row `q` of `R` has `a_set.len() >= 2` supporting columns. In `W(y)` (`sdg q[1]; h q[1]; cx q[0],q[1]; tdg q[1]; cx q[0],q[1]; t q[1]; h q[1]; s q[1];`), on any product input the leading `sdg q[1]` sees `a_set.len() <= 1`, and before the trailing `s q[1]`, `Affine::h_gate(1)` (`magic.rs` lines 402–405) clears row `1` and sets a single new column `v`, so `s q[1]` sees `a_set.len() == 1`. The mutation has zero effect on `W(y)` for any product input.
   - Fix: specify concrete active circuits/inputs for P-B4 where the mutated branch is non-vacuous — e.g., for `TableauCxPhase`, a circuit where `cx` acts on an already-entangled stabilizer with `x[i][c] & z[i][t]` active (such as `K(pi/4)` applied to an entangled input `h q[0]; cx q[0],q[1];`, or `Mutation::TableauSPhase` on `K(pi/4)|++>` in the X-basis); for `MagicSCross`, a Clifford+T circuit where `s` acts on a qubit with `>= 2` supporting columns in `R` (e.g. `h q[0]; h q[1]; cx q[0],q[1]; t q[0]; s q[1]; h q[1];`), or `Mutation::MagicGauss` on `W(y)`.

4. **False landing observable in Plant PL3 (Line 162; violates `M-PLANT-OBS`).**
   - Line 162 claims replacing `s q[0]; CZ` by bare `CZ` for `W(c)` "FAILS on `|++>` in X-basis (probability error `0.5`)".
   - Both `W(c)|++>` and `CZ|++>` yield the exact same X-basis 4-outcome distribution `(0.25, 0.25, 0.25, 0.25)`; the probability error on `|++>` in the X-basis is `0.0`, not `0.5`.
   - Fix: cite an active probe and its exact landing value — either `|+0>` in the X-basis (`W(c)` gives `(0.25, 0.25, 0.25, 0.25)` vs bare `CZ` giving `(0.5, 0.5, 0, 0)`, max per-outcome error `0.25`, total variation distance `0.5`) or `|++>` in the Y-basis (`(0.25, 0.25, 0.25, 0.25)` vs `(0.5, 0, 0, 0.5)`, max per-outcome error `0.25`, total variation distance `0.5`).

5. **Generator set `G_1` and `h_w` momentum modes are never defined (Lines 88, 100, 145).**
   - Lines 88, 100, and 145 reference "all `7` generators `{a, x, xi, y, c, h_w, u4}`" / "`G_1`", but the stake never states their 32-grid momentum indices `m = (m_1, m_2, m_3)`. In particular, `h_w` does not appear in `BARRINGTON2_STAKE.md` or `barrington2_ref.rs`.
   - Fix: explicitly define all 7 modes of `G_1` in Encoding `E`: `a = U(8, 0, 0) = -i X`, `x = U(0, 0, 2) = e^{-i pi/8} T`, `xi = U(0, 0, 30) = e^{+i pi/8} T^dag`, `y = U(0, 4, 0) = H Z`, `c = U(0, 0, 24) = i Z`, `h_w = U(8, 0, 4) = -i H`, `u4 = U(0, 0, 4) = e^{-i pi/4} S`.

6. **Estimator `g_S1R_meas(T)` in Line L2's branch condition is undefined (Line 186).**
   - Line 186 grades `L2-DERIVED-AND-GAP` on `|g_S1R_meas(T) - arctan(sqrt(3 / (2 T)))| <= tol_coup`, but `g_S1R_meas(T)` is not defined anywhere in the stake.
   - Fix: define `g_S1R_meas(T)` explicitly from S1R's unread (`flags = 2`) and read (`flags = 0, place = 15`) `FLAV1R` buffers at beat `t = 0`, e.g., `e_meas(T) = (sum_i f_read_perp(i) . f_unread_perp(i)) / (sum_i ||f_unread_perp(i)||^2)` with `f_perp = f - (n_S1R . f) n_S1R` (or from `f_1` directly), and `g_S1R_meas(T) = (1/2) arccos(e_meas(T))`.

## SHOULD FIX

1. **Specify classical-bit / bitstring ordering for `holon-qasm` in `E_2` (Line 82).**
   - `holon-qasm/src/lib.rs` (lines 495, 533–536, 660–666) defaults to `measure q[k] -> c[k]` and builds `BTreeMap` keys in reverse order `c[n-1]...c[0]`, making `q[0]` the rightmost (LSB) character of the key. This opposes line 82's "`A` = MSB = QASM `q[0]`, `B` = LSB = QASM `q[1]`" for asymmetric 2-qubit probes such as `|+0>`. Explicitly state either `measure q[0] -> c[1]; measure q[1] -> c[0];` or the bit-reversal map when comparing `holon-qasm` keys against `Mx4` basis `|A, B>` (and note that for `NAND_d`, `B = q[0]` as LSB and `A_i = q[i+1]` matches `StateVecE` directly).

2. **Clarify `Magic` "exact `0`" vs `holon_qasm::run` returning `f64` (Lines 100, 179).**
   - `holon_qasm::run(..., Tier::Magic, ...)` and `magic::magic_amplitude` convert `Cyc` to `f64` at the end (`magic.rs:163, 694`), where `FRAC_1_SQRT_2^2 = 0.4999999999999999` introduces `~1e-16` rounding rather than exact `0`. State explicitly that exact `0` in `Z[e^{i pi/4}]` is checked via `magic::Affine::amplitude` (exact `Cyc`) prior to `to_complex()`, while `holon_qasm::run` probability maps are checked to `<= tol_short`.

3. **Align `NAND_2` tolerance between Hand Predictions (Line 117) and Derived Tolerances / Line L3 (Lines 131, 194).**
   - Line 117 states `<= tol_short = 1e-12` for `NAND_2`, while lines 131 and 194 derive and grade `tol_nand2 = 1e-11`. Update line 117 to `<= tol_nand2 = 1e-11`.

4. **Align Gate B6 and Plant P-B6, and specify `g` in B6 (Lines 146, 157).**
   - Gate B6 does not state which `g` value(s) it tests for `Tr_B[U_read(n_S1R, g)(rho (x) |0><0|) U_read^dag]` vs `Read.read n_S1R (cos 2g)`.
   - Plant P-B6 compares `U_read(e_3, g_S1R(16))` against S1R's post-read Bloch vectors at `T = 16` (a Line L2 observable, not B6's own check). State B6's test `g` explicitly (e.g. `g_S1R(16, 0)`) and have P-B6 inject `n = e_3` into B6's own check (giving error `(1 - 29/35) * sqrt(3)/2 = 0.1485 > 0.01` on `|0>`).

5. **Document how `|1>` at `(32, 32, 32)` is prepared on unmodified `kernel.wasm` S1 (Line 100).**
   - `w3_init()` (`60_walk3.wat:49–65`) hardcodes `u = (1, 0), d = (0, 0)` at `(32, 32, 32)` and exports no `|1>` initializer. State explicitly that the harness prepares `|1>` on unmodified `kernel.wasm` by calling `w3_init()`, overwriting `CELLS3[32, 32, 32]` (`u_re = 0.0, d_re = 1.0`) in exported `memory`, and calling `w3_frame(1)`.

6. **Tighten Line L2 branch edge and generator domain (Line 186).**
   - Specify `f in {a, x, y, c}` in `max_f ||W_S(f) - C(f)||_2 <= g_S1R(T) / 2`.
   - Write `g_max < pi/4 - tol_coup` in `L2-DERIVED-AND-GAP` so the boundary sits on the exact cell edge shared with `L2-DERIVED-REACHES-PI4` (`|g_max - pi/4| <= tol_coup`).

7. **Complete Gate B0 regression scope, carrier audit parenthetical, and `W(c^-1)` entry (Lines 86–94, 140).**
   - Line 140 runs `gate3.mjs` (9/9), `gate1r.mjs` (6/6), `gate2.mjs` (8/8), `gate3n.mjs` (7/7), and `gate4.mjs` (8/8), omitting S0 (`gate.mjs`, 9/9), S1P (`gate3p.mjs`, 7/7), and L1 (`gatel1.mjs`) despite pinning their artifacts in the baseline table; either include them in B0 or state why they are omitted.
   - Add `L1: one-loop integrand` to line 90's carrier audit parenthetical (since `kernel.wasm` includes `b0_loop1.wat`), and add `W(c^-1) = (S^dag (x) I) CZ` to the correspondence table (used in `NAND_1` and `NAND_2`).

## NOTES

- **Lean spine witnesses:** All 12 cited witnesses (`StraightLine.{frame_zero, frame_moves_one_cell, cone_frames, hopPerm}`, `Read.{read, read_axis, read_across, read_mixture, read_order_adj}`, `Locks.antiparticle_frame`, `Stabilizer.{tableau_closed_under_hadamard, tableau_not_closed_under_rotation}`) exist verbatim in `lean/CIRISHolon/` and match the stake's summary.
- **Git commits and isolation:** All 4 cited commits (`5998536c`, `efc1c46a`, `d1e26d4d`, `c8f7505d`) resolve cleanly to the stated commits; `85_barrington2.wat` is absent from `engine/kernel/src/`; `kernel.wasm` (`119,108` B, `497` pages in `00_memory.wat`) and `b2.wasm` (`15,451` B) match the stated sizes.
- **CLAUDE.md writing rules & prior art:** Zero hedge words, zero durations, and no forbidden framing ("fitted", "put in", "setting", "counterterm") appear in the draft. Prior art credits match `PRIOR_ART.md`; adding Barrington (1989) and Ablayev, Moore and Pollett (2002) (`PRIOR_ART.md` row C13) for `NAND_1`/`NAND_2` is recommended.
- **Global phases in `NAND_1`/`NAND_2`:** `W(c) = (S (x) I) CZ` and `W(c^-1) = (S^dag (x) I) CZ` have zero global phase (relative phase between `|0>_A` and `|1>_A` is exact), and all single-qubit frame phases in `nand_tree` cancel in inverse pairs except one input-independent global factor `-i` from `not`'s `ci`, so post-`H^(x 2^d)` interference probabilities match identically between B2 and QVM.
- **Two-qubit `stabrank` probes:** `U_read(e_3, pi/4)|++>` and `W(a)|++>` are product stabilizer states (since `|+>_B` is a `+1` eigenstate of `X_B`). They validly test `Stab::recognize_cyc`, and adding `U_read(e_3, pi/4)|+0>` would additionally test an entangled stabilizer state.
- **Refusal check `r1_init(2, 15, 0) == 0`:** Validly verifies S1R's domain refusal (`a0_read1r.wat:34–43`); note also that `h(T, 0) = 3/T = 2` requires `T = 1.5`, so even `T = 2` would only reach `h = 1.5 < 2`.

## Numeric checks (off-staked)

All checks below were run strictly off the staked parameter points (no `T in {16, 128, 512, 4096}`, no staked `n = 32` 7-generator set, no staked `NAND_1`/`NAND_2`):

1. **S1 impulse-response Fourier sign on off-staked `n = 12` grid (`m in {(1,5,7), (11,2,3), (0,0,5), (6,6,6), (3,4,5)}`):**
   - Simulating 1 frame `F_0 = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` on `|0>` and `|1>` and summing with `exp(-i (pi/12)(m . dx))` matches `U(k) = A(k_1) B(k_2) C(k_3) B(k_2) A(k_1)` to `max_err = 3.331e-16`.
   - Reversing the Fourier sign to `exp(+i (pi/12)(m . dx))` yields `U(k)^dag` to `3.511e-16` (confirming line 70's sign convention and P-B5's mechanism).

2. **S1R beat `t = 0` channel & coupling derivation at off-staked `T in {32, 64, 256, 1024, 2048}`:**
   - Axis check: `|n_S1R . n_S1R - 1| = 1.110e-16`; `||R_y(pi/3) s_3 R_y(-pi/3) - n_S1R . s||_max = 1.110e-16`.
   - Across all `4,096` modes per `T`, `f_read` matches `Read.read n_S1R (cos 2 g_th) f_unread` to `0.000e+00` and matches explicit `4x4` Kraus dilation `Tr_B[U_read(n_S1R, g_th) (rho (x) |0><0|) U_read^dag]` to `<= 2.08e-16`.
   - Coupling estimator accuracy `|g_est - arctan(sqrt(3/(2T)))|`:
     - `T = 32` (`g_th = 0.213216`): transverse LS `8.33e-17`, `f_1` LS `1.94e-16`.
     - `T = 64` (`g_th = 0.151914`): transverse LS `1.39e-16`, `f_1` LS `4.16e-16`.
     - `T = 256` (`g_th = 0.076398`): transverse LS `4.58e-16`, `f_1` LS `2.78e-16`.
     - `T = 1024` (`g_th = 0.038255`): transverse LS `2.29e-16`, `f_1` LS `5.00e-16`.
     - `T = 2048` (`g_th = 0.027057`): transverse LS `1.24e-15`, `f_1` LS `1.24e-15` (all well within `tol_coup = 1e-11`).
   - Off-staked plant checks at `T = 32`: unrotated axis `n = e_3` gives `max_err = 0.0775 > 0.01`; zero coupling `g = 0` gives `max_err = 0.0853 > 0.01`.

3. **Two-qubit operator identities (off-staked `g = 0.37` and exact circuit checks):**
   - At `g = 0.37`: `||U_read(e_3, g) - (I (x) y) K(g) (I (x) y^dag)||_max = 1.363e-16`, whereas the stake's line 89 `(I (x) y^dag) K(g) (I (x) y)` has `max_err = 0.7232 = 2 sin(0.37)` and equals `U_read(e_3, -g)` to `1.363e-16` (confirming MUST FIX #2).
   - `W(y)` QASM product: `||(I (x) S H)(I (x) T) CX (I (x) T^dag) CX (I (x) H S^dag) - C(H Z)||_max = 2.220e-16` (zero global phase confirmed).
   - PL3 (`W(c)` vs bare `CZ`):
     - On `|++>` in X-basis: both give `[0.25, 0.25, 0.25, 0.25]`, `max_diff = 0.000e+00` (confirming MUST FIX #4).
     - On `|++>` in Y-basis: `[0.25, 0.25, 0.25, 0.25]` vs `[0.5, 0, 0, 0.5]`, `max_diff = 0.2500` (TVD `0.5`).
     - On `|+0>` in X-basis: `[0.25, 0.25, 0.25, 0.25]` vs `[0.5, 0.5, 0, 0]`, `max_diff = 0.2500` (TVD `0.5`).
