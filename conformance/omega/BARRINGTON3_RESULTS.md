# BARRINGTON-3 results: autonomous spatial scattering entangles cleanly, the 1D Walk-QCA matches `H^(x L) prod CZ` with exact magic under `y x`, and a time-independent 3-particle spatial walk evaluates `NAND` on 46,656 states

Stake `conformance/omega/BARRINGTON3_STAKE.md` (FROZEN `b890ec69`, committed alone after one blind adversarial review `BARRINGTON3_REVIEW.md` `0f2de316` whose 7 MUST FIX and 7 SHOULD FIX items were applied in one pass; zero amendments).
Kernel tier: Tier B3 hand-written WebAssembly text `engine/kernel/b3/86_barrington3.wat` built to `engine/kernel/b3/b3.wasm` (`10,609` bytes, `0` imports, validated under `--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types`), gated by `engine/kernel/gate_barrington3.mjs`.
Bit-for-bit referee: `engine/crates/holon-closure/src/barrington3_ref.rs` and `engine/crates/holon-closure/examples/barrington3.rs`.
Full output: `conformance/omega/BARRINGTON3_RUN.txt`. Run 2026-12-08.

All seven gates G0 to G6 pass GREEN and all ten plants P-G0 to P-G6 and P1 to P3 are CONVICTED.

## The finding

**Branches fired: `S1-ENTANGLING`, `S2-CQCA-AND-MAGIC`, `S3-EXACT-NAND`.**

1. **Autonomous translation-invariant `Walk3` scattering & flat-band cage (`S1-ENTANGLING`).** On `L = 16`, `T = 4` uniform autonomous steps `U_S1(g) = K_occ(2 g) (S_3(2) (x) S_3(2))` with zero external clock, zero spatial defects, and zero external routing deliver `100%` localization (`0` dispersion outside parametric output ports `(6 + w_A, 4 + w_B)`). At `g = pi/4` (Arm E), `U_rail(pi/4)` sits at exact Makhlin invariants `(G_1, G_2) = (0, 1)` (`C_max = 1`, perfect entangler) in `Z[omega][1/2]`. Across `G_S1 = {0.05, 0.2, 0.5}` (Arm S), `U_rail(g)` stays dispersionless (`0` leak, unitary to `1.110e-16`) with `(G_1, G_2, C_max) = (0.990033, 2.980067, 0.099833)`, `(0.848353, 2.696707, 0.389418)`, and `(0.291927, 1.583853, 0.841471)` matching `(cos^2 2g, 1 + 2 cos^2 2g, sin 2g)` to `<= tol_short = 1e-12`. The walk's `(k_1, k_2) = (pi/2, 0)` flat-band cage `F_cage = A(pi/2) S_3(2) A(pi/2)` hops to exact weights `(0.5, 0, 0.5)` at `x = (7, 8, 9)` (`t = 1`), returns to `-|x = 8, 0>` (`t = 2`), and returns to `+|x = 8, 0>` (`t = 4`) EXACT in `Z[omega][1/2]`.
2. **Translation-invariant 1D Walk-QCA (`S2-CQCA-AND-MAGIC`).** With zero external clock, zero spatial defects, and zero external routing, one fixed uniform step `T_walk = (bigotimes_j y_j) (prod_j K_{j,(j+1) mod L}(pi/4))` equals `-T_CQCA` on `L = 4` (`16/16` columns exact) and `+i T_CQCA` on `L = 6` (`64/64` columns exact) in `Z[omega][1/2]`. `T_walk^2 |0>^(x 6)` satisfies all `6/6` 1D cluster stabilizers `X_{j-1} Z_j X_{j+1} = +1` EXACT. On `L = 4`, 1 step of `T_walk` executes exact teleported `T * H` (`m_0 = 0`) / `T^dag * H` (`m_0 = 1`) on all `4 x 4` `(input, outcome)` pairs with site `3` unentangled in `|+>_3`. On `L = 6`, 1 step of `T_walk` with `u4 |+>_1` bridge executes exact mediated `CZ`-class evolution `U_{CZ}^{(m_1)} = e^{+i pi/4} (H_0 (x) H_2) K((-1)^{m_1+1} pi/4)` with `P(m_1) = 1/2`, `|+++>_{345}` unentangled, and exact Makhlin `(G_1, G_2) = (0, 1)` for BOTH `m_1 = 0` and `m_1 = 1`. Purely unitary `T_walk` on `L = 4` stays strictly Clifford (`is_clifford = true` on all `8` Pauli generators, `S_4 = 1` exact), whereas replacing `y` by `y * x` (`T_walk_nc`) leaves the Clifford group in `1` uniform step (`is_clifford = false`) and drives `|0000>` in `2` steps to exact `S_4 = 81/256 = 0.31640625` in `Z[omega][1/2]` (`M_2 = 4 log_2(4/3) = 1.660150 > tol_magic = 1e-11`).
3. **Time-independent 3-particle spatial `NAND` walk (`S3-EXACT-NAND`).** Repeated application `U_stat^16` of ONE fixed zero-argument spatial step on the full unrestricted `36^3 = 46,656`-state 3-particle Hilbert space (`L = 18` static parallel dual-rail tracks, `S_3(2)|_{s=0}`, static 32-grid couplers, static `K_occ(pi)` crossing bridges) evaluates `NAND(w_0, w_1)` EXACTLY in `Z[omega][1/2]` on `4/4` inputs with landing state `-omega^3 |x=16, w_0; x=16, w_1; x=16, NAND(w_0, w_1)>` and `0` amplitude on all `46,655` other spatial basis states. On `|+>_{A_0} |+>_{A_1} |0>_B`, `U_stat^16` preserves exact superposition linearity and post-`H^(x 2)` lands in `|psi_target>` with exact fidelity `F = 1` (`F = 1/4` exact under mid-run decoherence P-G5).

## Gates (G0 to G6)

| gate | result | measured | bar |
|---|---|---|---|
| **G0** Tier B3 WASM (`b3.wasm`, `10,609` B, `0` imports) vs Rust referee | **GREEN** | `21/21` FNV-1a 64 digests identical (`0` differing bits) | `0` differing bits |
| **G1** exact operator unitarity and norm preservation | **GREEN** | `F_cage` (`32x32`), `T_walk` (`L=4,6`), `T_walk_nc` (`L=4`) exact unitary; all local factors & step trajectories `||psi||^2 = 1` exact; Arm S `1.110e-16` | exact / `<= 1e-12` |
| **G2** all 10 Carrier §1 32-grid frame identities in `Cyc<8>` | **GREEN** | `10/10` exact (`a, x, xi, u4, y, h_w, c, ci, A(pi/2), K_occ^2`) | exact |
| **G3** zero checked `i64` overflow | **GREEN** | `0` overflows across Tier B3 WASM and Rust referee | `0` |
| **G4** translation invariance `[U, T_shift] = 0` & zero-arg step API | **GREEN** | S1 (`1,024`), `F_cage` (`32`), S2 `T_walk` (`L=4,6`), `T_walk_nc` (`L=4`) all exact | exact |
| **G5** S3 superposition linearity and post-`H^(x 2)` fidelity | **GREEN** | `lin = true`, `exact_target = true`, `F = 1` exact in `Cyc<8>` | exact |
| **G6** 3D `Walk3` `t = 12` dispersion calibration (pre-read) | **GREEN** | `|norm-1| = 0.000e0`, `reach = 24`, `v = [0.158905, 0.159856, 0.161487]`, `spread = 0.002582` | `<= 1e-10`, `[0.14, 0.18]`, `<= 0.02` |

## Plants (P-G0 to P-G6, P1 to P3)

| plant | fault injected | measured | status |
|---|---|---|---|
| **P-G0** | 1-bit flip in Tier B3 WASM exported S3 buffer | digest `71de6c69f790a3bd` vs ref `bbcf97f7d9e67a7c` | **CONVICTED** |
| **P-G1** | projective absorption (`0` on `x_A == x_B`) in S1 | final `||psi||^2 = 0.0000` | **CONVICTED** |
| **P-G2** | wrong Hadamard mode `U(8, 0, 2)` vs `-i H` | `||U(8, 0, 2) - (-i H)||_2 = 0.390181 > 0.3` | **CONVICTED** |
| **P-G3** | `i64::MAX + 1` and `(1<<32)*(1<<32)` | WASM traps (`add=true, mul=true`); Rust panics (`add=true, mul=true`) | **CONVICTED** |
| **P-G4** | S1 `K_occ` disabled at `x = 5` & S2 `y_0 -> I_2` | `[U, T_shift] != 0` on both S1 (`s1_x5=true`) and S2 (`s2_site0=true`) | **CONVICTED** |
| **P-G5** | mid-run measurement of `(w_0, w_1)` before `H^(x 2)` | exact fidelity `F = 1/4 = 0.250000` | **CONVICTED** |
| **P-G6** | frozen 3D `Walk3` at `t = 0` | `reach = 0 != 24`, `m2 = 0.0` | **CONVICTED** |
| **P1** | same-parity rails `{2, 4}` / `{8, 10}` on S1 | `S1-PRODUCT`, `(G_1, G_2) = (1, 3)` exact, `C_max = 0`, `0` dispersion | **CONVICTED** |
| **P2** | zero coupling `K(0) = I_4` on S2 | `S2-MISS`, `T_walk(0)^2 |0^6> = |1^6>` exact, `CZ` `(G_1, G_2) = (1, 3)` | **CONVICTED** |
| **P3** | dropped `V_contact = I` on S3 | `S3-MISS`, fails `1/4` specifically on `w = (1, 1)` | **CONVICTED** |

## What this places in complexity, and honesty about P and NP

- **S1 (`S1-ENTANGLING`)** places purely translation-invariant, time-independent `Walk3` ballistic scattering + `K_occ` in a diagonal entangling sub-regime (**P** without rail mixing).
- **S2 (`S2-CQCA-AND-MAGIC`)** proves that uniform `T_walk` equals the 1D cluster-generating Clifford QCA `T_CQCA = H^(x L) prod CZ` up to global phase `e^{-i L pi/4}` (purely unitary evolution stays in **P** by Gottesman–Knill; lifting to **BQP** requires the 2D cluster-state lift for adaptive MBQC per Raussendorf and Briegel 2001 or 1D global pulses per Raussendorf 2005b), while uniform `T_walk_nc(y x, pi/4)` leaves the Clifford group in 1 step with exact `S_4 = 81/256` (`M_2 = 1.660150`).
- **S3 (`S3-EXACT-NAND`)** proves that a time-independent multi-particle spatial walk (`U_stat^T`, zero external time-dependent clock, zero time-dependent routing) built from `S_3(2)|_{s=0}`, static 32-grid couplers, and static `K_occ(pi)` bridges executes universal classical (`NAND`) and Clifford+T quantum logic (`Toffoli`) in the **BQP** multi-particle spatial-walk model (Childs 2009; Childs, Gosset and Webb 2013; Lovett et al. 2010).
- **Honesty about P and NP:** Every regime in BARRINGTON-3 sits inside **BQP** (or **P** for the Clifford / diagonal sub-regimes). Removing the external clock and time-dependent routing moves control into space and initial states; it does not enlarge the class beyond BQP and does not bear on P against NP.
