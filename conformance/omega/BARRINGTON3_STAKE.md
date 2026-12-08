# BARRINGTON-3 stake: removing the outside hand in space and time

DRAFT 2026-12-08 (committed alone before review, code, build or run). Sequel to `conformance/omega/BARRINGTON2_STAKE.md` and `BARRINGTON2_RESULTS.md` (`c8f7505d`).

## Spine witnesses and misfit contacts

witness: `CIRISHolon.StraightLine.frame_zero`
witness: `CIRISHolon.StraightLine.frame_moves_one_cell`
witness: `CIRISHolon.StraightLine.cone_frames`
witness: `CIRISHolon.StraightLine.hopPerm`
witness: `CIRISHolon.StraightLine.reach_onsite`
witness: `CIRISHolon.StraightLine.step7_returns`
witness: `CIRISHolon.StraightLine.step8_speeds`
witness: `CIRISHolon.Read.read`
witness: `CIRISHolon.Read.read_mixture`
witness: `CIRISHolon.Locks.antiparticle_frame`

misfits: `M-SPINE-UNREAD`, `M-PLANT-OBS`, `M-PLANT-SECTOR`, `M-CONTROL-CANNOT-FAIL`, `M-BOUND-HYPOTHESIS-UNMET`, `M-HOMOG`, `M-VOLUME-SCALE`, `M-COND-PROBE`, `M-NONBIJECTIVE-STEP`, `M-PROBE-EIGENSTATE`, `M-TAG-AS-PROPERTY`, `M-SCREEN-SCOPE-UNSTATED`, `M-SORTS-NOT-SEPARATES`, `M-GAUGE-LAUNDER`

**What the spine proves and what this stake reads.** `StraightLine.lean` proves that one frame `F_0 = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` is a translation-invariant bijection with reach `2` half-cells (`1` cell) per axis (`frame_zero`, `hopPerm`, `cone_frames`), that axis waves propagate at speed `1` cell per frame (`step8_speeds`), that period-4 rest modes exist (`step7_returns`), and that on-site maps have reach `0` (`reach_onsite`). BARRINGTON-2 (`c8f7505d`) removed input-dependent classical branching using a static gate tape on spin Hilbert space, leaving the time-dependent gate clock and pairwise routing outside. None of those theorems or runs decides whether **time-independent** spatial dynamics built from the walk's own frame `F_0`, its 32-grid spin frames, and local on-site contact execute entangling gates, universal QCA dynamics, and a fixed 2-input `NAND` program with zero external gate clock and zero external routing. Those three questions are Lines S1, S2, and S3.

## The question, in one piece

With the external time-dependent gate clock and external pairwise router both removed, what can the walk's own spatial dynamics plus local contact compute?

We stake the three smallest decisive autonomous spatial regimes in increasing expressive power:
- **Line S1 (pure translation-invariant, time-independent `Walk3` multi-particle scattering):** zero external clock, zero spatial defects, zero external routing. Two dual-rail walkers on the `k_1 = k_2 = 0` axis-3 slice of `Walk3` (`F_0 = S_3(2)`) collide under translation-invariant on-site contact `K_occ(2 g)` (`x_A = x_B`). Does parity-selected ballistic scattering execute an exact perfect-entangling `CZ`-class gate with zero dispersion? We also check the walk's own `k_1 = pi/2, k_2 = 0` flat-band cage (`F_0^2 = -I` in position space) against generic 3D localized wavepacket dispersion in `Walk3`.
- **Line S2 (translation-invariant, time-independent 1D Walk-QCA, Raussendorf 2005):** zero external clock, zero spatial defects, zero external routing. On a periodic 1D ring of `L` walk spinors, one fixed uniform step `T_walk = (bigotimes_j y_j) (prod_j K_{j, j+1}(pi/4))` applies the single 32-grid frame `y = U(0, 4, 0)` to every site and the read dilation `K(pi/4)` to every nearest-neighbor bond identically at every step. Does `T_walk` equal Raussendorf's 1D universal QCA `T_Raussendorf = (bigotimes_j H_j) (prod_j CZ_{j, j+1})` up to global phase `e^{-i L pi/4}`, create the 1D cluster state in 2 steps from `|0>^(x L)`, execute non-Clifford `T * H` and entangling `CZ` gates from program-in-initial-state product preparation plus fixed `Z`-basis readout, stay strictly Clifford under purely unitary evolution, and break the Clifford normalizer in 1 step when `y` is replaced by the translation-invariant non-Clifford 32-grid product `y * x`?
- **Line S3 (time-independent 3-particle spatial walk with a static spatial program pipeline, Childs 2009; Childs, Gosset and Webb 2013):** zero external clock, zero external routing; spatial translation invariance broken by a static 1D spatial layout of 32-grid rail couplings and co-location `CZ` crossings (`K_occ(pi)`). Repeated application `U_stat^16` of ONE fixed time-independent unitary on the full unrestricted 3-particle spatial Hilbert space (`36^3 = 46,656` basis states, `L = 18` sites x `2` rails per walker) carries 3 dual-rail walkers through the exact Clifford+T Toffoli+NOT pipeline. Does `U_stat^16` evaluate `NAND(w_0, w_1)` exactly on all `4/4` inputs in `Z[zeta^4][1/2]` with zero spatial leakage outside the output port `x = 16` and exact coherent superposition interference on `|+>|+>|0>`?

## What is inside and what remains outside

- **Inside BARRINGTON-3:**
  - **Zero external time-dependent gate clock** across all three lines S1, S2, S3: evolution is `U^T` for one fixed time-independent spatial unitary `U`.
  - **Zero external pairwise routing** across all three lines S1, S2, S3: two-walker interactions occur exclusively at fixed local contacts (`x_A = x_B` in S1 and S3; fixed nearest-neighbor bonds `(j, j+1) mod L` in S2).
  - **Full spatial translation invariance** in S1 and S2 (every site has the identical local rule; the program in S2 is encoded solely in the initial product state at `t = 0`).
  - **Static spatial program layout** in S3 (spatial translation invariance is broken by the static circuit sites `x = 0..15`, as in Childs 2009 and Childs, Gosset and Webb 2013; time translation invariance is exact).
- **Outside BARRINGTON-3:**
  - initial state preparation at `t = 0` (placing walkers at the input ports in S1 and S3; preparing the product initial state `|psi>_0 (x) (x|+>)_1 ... |0>_{L-1}` in S2);
  - final projective readout at `t = T` (and in S2's MBQC/Raussendorf mode, classical Pauli-byproduct tracking / adaptive angle sign for arbitrary multi-step non-Clifford depth);
  - the physical coupling angle `g` (owed separately as in BARRINGTON-2; S1 tests both exact `g = pi/4` and a float sweep `G_S1 = {0.05, 0.2, 0.5}`).
  - **Honest physical boundary on S1:** Pure translation-invariant `S_3(2)` + diagonal `K_occ(2 g)` preserves rail occupation numbers and does not mix rails; single-qubit rail mixing requires either a uniform spin coin (S2) or static spatial scatterers (S3).

## Carrier

1. **Exact cyclotomic ring (`Cyc<8>` = `Z[zeta_8][1/2]`, `zeta_8 = exp(i pi / 8)`).** Every 32-grid frame used in BARRINGTON-3 lies inside the sub-ring `Z[zeta_8][1/2]` (`Cyc<8>` in `frames_exact.rs`, narrowed from `frame::<32>`):
   - `id = U(0, 0, 0) = I_2`
   - `a = U(8, 0, 0) = -i s_1 = -i X`
   - `x = U(0, 0, 2) = exp(-i (pi/8) s_3) = e^{-i pi/8} T`
   - `xi = U(0, 0, 30) = exp(+i (pi/8) s_3) = e^{+i pi/8} T^dag`
   - `y = U(0, 4, 0) = exp(-i (pi/4) s_2) = H Z`
   - `h_w = U(8, 0, 4) = (-i / sqrt 2) (s_1 + s_3) = -i H` (single 32-grid frame!)
   - `c = U(0, 0, 24) = i s_3 = i Z`, `ci = U(0, 0, 8) = -i s_3 = -i Z`
   - `K(pi/4) = diag(e^{-i pi/4}, e^{+i pi/4}, e^{+i pi/4}, e^{-i pi/4})` (`e^{-i pi/4} = zeta_8^{-2}`)
   - `K_occ(pi/2) = diag(-i, 1, ...)` (`-i = -zeta_8^4`) and `K_occ(pi) = K_occ(pi/2)^2 = diag(-1, 1, ...)`.
   All Arm E operations run in checked `i64` arithmetic (`G3`).

2. **Line S1 carrier (2-walker 1D axis-3 `Walk3` slice + flat-band cage + 3D `Walk3` dispersion control):**
   - **Ballistic pair:** Periodic 1D chain of `L = 16` cells (`x in {0..15}`). Single-walker Hilbert space `C^16 (x) C^2` (`32` states); two-walker space `C^{1024}` (`(x_A, s_A, x_B, s_B)`). Uniform autonomous step `U_S1(g) = K_occ(2 g) (S_3(2) (x) S_3(2))`, where `S_3(2) |x, 0> = |(x+1) mod 16, 0>`, `S_3(2) |x, 1> = |(x-1) mod 16, 1>`, and `K_occ(2 g)` multiplies states with `x_A == x_B` by `e^{-i 2 g}` (`1` otherwise).
   - Dual-rail input basis: `|0>_A = |x_A=2, s_A=0>`, `|1>_A = |x_A=3, s_A=0>`; `|0>_B = |x_B=8, s_B=1>`, `|1>_B = |x_B=9, s_B=1>`. Output ports after `T = 4` identical steps: `x_A = 6 + w_A`, `x_B = 4 + w_B`.
   - Arm E (`g = pi/4`, exact `Cyc<8>`) and Arm S (`g in G_S1 = {0.05, 0.2, 0.5}`, deterministic Horner `f64` from BARRINGTON-2).
   - **Flat-band cage:** Periodic 1D chain `L = 16`, single walker on `(k_1, k_2) = (pi/2, 0)` slice of `Walk3`, `F_cage = A(pi/2) S_3(2) A(pi/2)` with `A(pi/2) = (I - i s_1)/sqrt 2` in exact `Cyc<8>`, initialized at `|x = 8, s = 0>` and evolved for `t = 1, 2, 4` steps.
   - **3D `Walk3` dispersion control:** `holon_closure::walk3::Walk3::new()` (`64^3` lattice, `u = (1, 0)` at centre `(32, 32, 32)`), evolved for `t = 12` frames (`m2(axis) / (4 * t^2)` in cells^2/frame^2 against `v_limit = 0.157947`, confirming generic 3D dispersion).

3. **Line S2 carrier (1D translation-invariant Walk-QCA on periodic rings `L = 4` and `L = 6`):**
   - `L`-qubit Hilbert space `(C^2)^(x L)` (`16` amplitudes at `L = 4`, `64` at `L = 6`), exact `Cyc<8>`.
   - Uniform translation-invariant step: `T_walk = (bigotimes_{j=0}^{L-1} y_j) * (prod_{j=0}^{L-1} K_{j, (j+1) mod L}(pi/4))`.
   - Non-Clifford translation-invariant step: `T_walk_nc = (bigotimes_{j=0}^{L-1} (y x)_j) * (prod_{j=0}^{L-1} K_{j, (j+1) mod L}(pi/4))`, where `y x = U(0, 4, 0) U(0, 0, 2)` is applied identically at every site.
   - Zero external clock, zero spatial defects, zero external routing.

4. **Line S3 carrier (unrestricted 3-particle spatial walk on `L = 18` dual-rail sites, `36^3 = 46,656` basis states, exact `Cyc<8>`):**
   - Three dual-rail walkers `p in {0 (A_0), 1 (A_1), 2 (B)}`, each with position `x_p in {0..17}` and rail `r_p in {0, 1}`. Basis index `idx = ((2 x_0 + r_0) * 36 + (2 x_1 + r_1)) * 36 + (2 x_2 + r_2)` (`0 .. 46,655`).
   - One fixed time-independent spatial step `U_stat = S_shift * V_contact * V_rail`, applied identically `T = 16` times (`U_stat^16`):
     1. `V_rail`: at each site `x` independently for each walker `p`, applies the static 32-grid `2x2` rail coupling `C_{p, x}` (`I_2`, `h_w = U(8, 0, 4)`, `x = U(0, 0, 2)`, `xi = U(0, 0, 30)`, or `a = U(8, 0, 0)`) from the fixed 16-layer Clifford+T Toffoli+NOT table below; `I_2` at `x in {16, 17}`.
     2. `V_contact`: local co-location contact `K_occ(pi)` multiplying by `-1` when the designated pair `(p, q)` at site `x_c` both sit at `x_p = x_q = x_c` on rail `r_p = r_q = 1`:
        - `x_c in {0, 6}`: pair `(A_1, B)`
        - `x_c in {3, 9}`: pair `(A_0, B)`
        - `x_c in {11, 14}`: pair `(A_0, A_1)`.
        (At all other sites and all other `(x_p, x_q)` pairs, `V_contact = I`.)
     3. `S_shift`: uniform `Walk3` forward shift `S_3(2)` on all 3 walkers (`x_p -> (x_p + 1) mod 18`, leaving `r_p` unchanged).

   **Fixed static 16-layer spatial layout (`x = 0..15`, `I` at `x = 16, 17`):**

   | `x` | `C_{A_0, x}` | `C_{A_1, x}` | `C_{B, x}` | `V_contact` pair (`r=1` co-location) |
   |---|---|---|---|---|
   | `0` | `I` | `I` | `I` | `(A_1, B)` |
   | `1` | `I` | `I` | `h_w` | — |
   | `2` | `I` | `I` | `xi` | — |
   | `3` | `I` | `I` | `h_w` | `(A_0, B)` |
   | `4` | `I` | `I` | `h_w` | — |
   | `5` | `I` | `I` | `x` | — |
   | `6` | `I` | `I` | `h_w` | `(A_1, B)` |
   | `7` | `I` | `I` | `h_w` | — |
   | `8` | `I` | `I` | `xi` | — |
   | `9` | `I` | `I` | `h_w` | `(A_0, B)` |
   | `10` | `I` | `x` | `h_w` | — |
   | `11` | `I` | `h_w` | `x` | `(A_0, A_1)` |
   | `12` | `x` | `h_w` | `h_w` | — |
   | `13` | `I` | `xi` | `a` | — |
   | `14` | `I` | `h_w` | `I` | `(A_0, A_1)` |
   | `15` | `I` | `h_w` | `I` | — |

## Hand predictions (before any run)

- **S1 (ballistic parity-collision entangler):**
  - After `T = 4` uniform steps `U_S1(g)^4`, `(w_A, w_B)` arrives at `(x_A = 6 + w_A, s_A = 0; x_B = 4 + w_B, s_B = 1)` with `0` amplitude at every other site (`100%` localization, `0` dispersion).
  - Rail unitary: `U_rail(g) = diag(e^{-i 2 g}, 1, 1, e^{-i 2 g}) = e^{-i g} K(g)`.
  - At `g = pi/4` (Arm E): `U_rail(pi/4) = diag(-i, 1, 1, -i)`, `det = -1`, Makhlin `(G_1, G_2) = (0, 1)` EXACT, `C_max = 1`.
  - Across `G_S1 = {0.05, 0.2, 0.5}` (Arm S): `G_1 = cos^2(2 g) = {0.990033, 0.848353, 0.291927}`, `G_2 = 1 + 2 cos^2(2 g) = {2.980067, 2.696707, 1.583853}`, `C_max = sin(2 g) = {0.099833, 0.389418, 0.841471}`.
  - Flat-band cage `(k_1, k_2) = (pi/2, 0)`: after `t = 1` frame, weight at `x = 8` is `0` (`0.5` at `x = 7`, `0.5` at `x = 9`); after `t = 2` frames, state is `-|x = 8, s = 0>` EXACT (`0` weight outside `x = 8`); after `t = 4` frames, `+|x = 8, s = 0>` EXACT.
  - 3D `Walk3` control at `t = 12`: `m2(axis) / (4 * 12^2) in [0.14, 0.18]` on all three axes (dispersing, against `0` for the ballistic rail and flat-band cage).
- **S2 (translation-invariant 1D Walk-QCA):**
  - Exact identity: `T_walk == -T_Raussendorf` on `L = 4` (all `16` basis columns exact) and `T_walk == +i T_Raussendorf` on `L = 6` (all `64` basis columns exact).
  - Cluster state: `T_walk^2 |0>^(x 6)` satisfies `(X_{j-1} Z_j X_{j+1}) |psi> = +|psi>` for all `j = 0..5` EXACT.
  - Program-in-initial-state `T * H` on `L = 4` (`|psi>_0 (x) (x |+>)_1 (x) |+>_2 (x) |0>_3`, 1 step of `T_walk`, `Z`-basis projection on sites `0, 1`): for every basis input `|psi> in {|0>, |1>, |+>, |+i>}` and every outcome `(m_0, m_1) in {0, 1}^2`, each outcome has exact probability `1/4` and site `2` lands in `- Z^{m_1} x X^{m_0} H |psi>` (exact non-Clifford `T * H` up to known Pauli byproduct and global phase `-e^{-i pi/8}`).
  - Program-in-initial-state `CZ` on `L = 6` (`|psi_A>_0 (x) |+>_1 (x) |psi_B>_2 (x) |0>_3 (x) |0>_4 (x) |0>_5`, 1 step of `T_walk`, `Z`-basis projection on site `1`): each outcome `m_1 in {0, 1}` has probability `1/2`, and sites `(0, 2)` land in `(H_0 (x) H_2) (Z_0^{m_1} (x) I_2) CZ_{02} |psi_A, psi_B>` (Makhlin `(G_1, G_2) = (0, 1)` EXACT on the output 2-qubit unitary!).
  - Clifford ceiling vs non-Clifford QCA on `L = 4`: `T_walk(y, pi/4)` maps all `8` single-qubit generators `{X_j, Z_j}` (`j = 0..3`) to signed Pauli strings (`is_clifford = true`), whereas `T_walk_nc(y x, pi/4)` fails the Pauli-normalizer check on `X_0` (`is_clifford = false`) and drives `|0000>` in `2` steps to a state with non-stabilizer Pauli expectation values (non-`{0, +-1}` Pauli expectations and positive stabilizer Rényi-2 magic `M_2 > 0`).
- **S3 (time-independent 3-particle spatial `NAND` walk):**
  - Starting at `|x_0=0, w_0; x_1=0, w_1; x_2=0, 0>` and applying `U_stat` `16` times identically on the full `46,656`-state spatial Hilbert space, all `4/4` inputs `(w_0, w_1) in {00, 01, 10, 11}` land EXACTLY in `-zeta_8^3 |x_0=16, w_0; x_1=16, w_1; x_2=16, NAND(w_0, w_1)>` in `Cyc<8>`, with `0` amplitude on all `46,655` other spatial basis states.
  - Coherent superposition `|+>_{A_0} |+>_{A_1} |0>_B` at `x = 0` evolved by `U_stat^16` matches `(1/2) sum_{w} |psi_out(w)>` EXACT in `Cyc<8>`, and applying `H^(x 2)` to `(A_0, A_1)` at `x = 16` produces exact coherent interference (`0` error against the pure target; mid-run projective measurement of `(w_0, w_1)` drops fidelity from `1` to `1/4 = 0.25`).

## Views

- **V1 (S1 spatial scattering & rail-unitary view):** Exact `Cyc<8>` amplitudes at `t = 4` on `C^{1024}` (`L = 16`), extracted `4x4` rail unitary `U_rail`, exact Makhlin `(G_1, G_2)` (Arm E) and `f64` `(G_1, G_2, C_max)` (Arm S), flat-band cage return amplitudes at `t = 1, 2, 4`, and 3D `Walk3` `m2(t)/(4 t^2)` at `t = 12`.
- **V2 (S2 QCA operator, stabilizer, program-execution, and magic view):** Exact `Cyc<8>` `T_walk` columns against `e^{-i L pi/4} T_Raussendorf` (`L = 4, 6`), exact `X_{j-1} Z_j X_{j+1}` eigenvalues on `T_walk^2 |0>^(x 6)`, exact post-projection states for `T * H` (`L = 4`) and `CZ` (`L = 6`), exact Pauli-conjugation check on `{X_j, Z_j}` for `T_walk` vs `T_walk_nc`, and exact `M_2 = -log_2((1/16) sum_{P in P_4} <psi|P|psi>^4)` stabilizer Rényi-2 entropy of `T_walk_nc^2 |0000>` vs `T_walk^2 |0000>`.
- **V3 (S3 full `46,656`-state 3-particle spatial view):** Complete `Cyc<8>` state vector on `(L=18, r in {0,1})^3` after `U_stat^16` on all `4` basis inputs and `|+>|+>|0>`, plus FNV-1a 64 digests matching Tier B3 WASM bit for bit.

## Kernel tier and referee

- **Kernel tier: Tier B3 (`engine/kernel/b3/86_barrington3.wat`, built to `engine/kernel/b3/b3.wasm` via `engine/kernel/build.sh` with `--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types` and `0` imports; host harness `engine/kernel/gate_barrington3.mjs`).** Hand-written WebAssembly text implementing checked `i64` `Cyc<8>` arithmetic, S1 ballistic scattering (`L = 16`) and flat-band cage, S2 `T_walk` and `T_walk_nc` QCA steps (`L = 4, 6`), and S3 full `46,656`-state 3-particle `U_stat^16` evolution, exporting FNV-1a 64 digests of every final state vector.
- **Bit-for-bit referee: `engine/crates/holon-closure`** (`src/barrington3_ref.rs` and `examples/barrington3.rs`). Every exported FNV-1a 64 digest of Tier B3 WASM is matched bit for bit against this referee before any staked read (G0). The 3D `Walk3` dispersion control uses `holon_closure::walk3::Walk3` directly (already bit-for-bit gated with Tier S1 `60_walk3.wat` in `engine/kernel/S1_RESULTS.md`).

## Derived tolerances

All Arm E checks in S1, S2, and S3 are EXACT in `Z[zeta_8][1/2]` (`0` tolerance). For Arm S (`f64` in S1, `T = 4` steps + Makhlin invariants, and `M_2` stabilizer Rényi entropy in S2):
1. **Short-circuit `f64` tolerance (`tol_short = 1e-12`):** `T = 4` steps + `4x4` Makhlin multiplies involve `< 200` complex ops (`200 * 16 * u = 3.55e-13 <= 1e-12`).
2. **Concurrence boundary edge (`tol_Cmax = 1e-6`):** Derived as in BARRINGTON-2 (`C_max = sqrt(1 - G_1)` on the Ising slice, `sqrt(tol_short) = 1e-6`).
3. **Magic positivity edge (`tol_magic = 1e-6`):** For any stabilizer state on `L = 4`, `(1/16) sum_P <P>^4 = 1`, so `M_2 = 0` to `<= 256 * 16 * u < 1e-12`; a non-stabilizer state is strictly bounded away from `0` above `tol_magic = 1e-6`.

## Theorem hypotheses constructed by the instrument

| theorem | hypotheses required | how the instrument constructs and gates each hypothesis |
|---|---|---|
| `StraightLine.hopPerm`, `cone_frames`, `step8_speeds` | bijective axis-3 hop `S_3(2)`, reach `1` cell/frame, zero dispersion on `k_1 = k_2 = 0` | G1 verifies exact unitarity of `U_S1`, `F_cage`, `T_walk`, `T_walk_nc`, and `U_stat`; G2 verifies `U(8,0,4) == -i H`, `U(0,4,0) == H Z`, and `S_3(2)` dispersionless shift |
| Raussendorf (2005), *Phys. Rev. A* 72, 022301 | translation-invariant `T = H^(x L) prod CZ`, product initial states with program angles, Pauli readout | S2 constructs `T_walk = (bigotimes_j y_j)(prod_j K_{j,j+1}(pi/4))`, proves `T_walk == e^{-i L pi/4} T_Raussendorf` exact on `L = 4, 6`, and verifies `T * H` and `CZ` execution with fixed `Z`-basis readout |
| Gottesman–Knill (Gottesman 1998) | Clifford unitary normalizing the `L`-qubit Pauli group | S2 checks conjugation of all `8` Pauli generators `{X_j, Z_j}` on `L = 4` for `T_walk` (Clifford) vs `T_walk_nc` (non-Clifford) |
| Childs (2009); Childs, Gosset and Webb (2013) | time-independent multi-particle walk with static spatial scatterers and local co-location interaction | G4 verifies `U_stat` has zero time-dependence (the identical function `step_s3` runs `16` times with no step index `t` passed in); S3 runs `U_stat^16` on all `46,656` spatial states and verifies `4/4` exact `NAND` + coherent superposition interference |

## Gates

All gates G0 to G6 must pass GREEN and all plants P-G0 to P-G6 and P1 to P3 must be CONVICTED before any staked line S1 to S3 is read.

- **G0 (kernel against referee, bit for bit).** Tier B3 `b3.wasm` passes `wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types` with `0` imports, and every exported FNV-1a 64 digest (S1 Arm E `4` inputs, S1 flat-band cage `t=2,4`, S2 `T_walk` on `L=4,6`, S2 `T_walk_nc` on `L=4`, S3 `4` basis inputs + superposition + post-`H^(x 2)` interference) matches the Rust referee with `0` differing bits (EXACT).
- **G1 (exact unitarity and norm preservation).** `U_S1(pi/4)` (`4` inputs + superposition), `F_cage`, `T_walk` (`L = 4, 6`), `T_walk_nc` (`L = 4`), and `U_stat` (`4` inputs + superposition) preserve `||psi||^2 = 1` EXACT in `Cyc<8>` at every step; `U_rail(g)` in Arm S satisfies `||U U^dag - I_4||_max <= tol_short`.
- **G2 (32-grid frame identities).** `frame::<32>(32, [8, 0, 4])` equals `-i H`, `frame::<32>(32, [0, 4, 0])` equals `H Z`, and `K_occ(pi) == K_occ(pi/2)^2` EXACT in `Cyc<8>`.
- **G3 (zero checked `i64` overflow).** Every checked `i64` arithmetic operation in Tier B3 WASM and Rust finishes with `0` overflows (EXACT).
- **G4 (strict time-independence and translation invariance structural check).** (a) S1's `step_s1` and S2's `step_s2` commute with the 1-site spatial shift operator `T_shift` (`||[U, T_shift]|| = 0` EXACT on S1 and on S2 `L = 4` full `16x16` matrix); (b) S1, S2, and S3 step functions take NO step index `t` and NO input bit `w`.
- **G5 (S3 coherent superposition and interference).** Applying `U_stat^16` to `|+>_{A_0} |+>_{A_1} |0>_B` at `x = 0` equals `(1/2) sum_{w in {0..3}} U_stat^16 |w, 0>` EXACT in `Cyc<8>`, and applying `H^(x 2)` to `(A_0, A_1)` at `x = 16` matches the coherent pure target with `0` error (EXACT).
- **G6 (3D `Walk3` dispersion control calibration).** `Walk3::new()` evolved for `12` frames preserves `|norm - 1| <= tol_short`, has `reach == 24` half-cells (`12` cells), and `m2(axis) / (4 * 144)` agrees across all three axes within `0.02` and sits in `[0.14, 0.18]`.

## Plants

### Gate plants (P-G0 to P-G6)

- **P-G0 (1-bit flip on G0).** Carrier: 1-bit flip in Tier B3 WASM's exported S3 state buffer; active sector: exported digest. On paper: differing digest (`>= 1` bit). Must turn G0 RED. **FAILS** if G0 passes.
- **P-G1 (non-unitary damping on G1).** Carrier: replacing `K_occ(pi/2)` by a projective absorption (`0` on co-location `x_A == x_B`) in S1; active sector: `(0, 0)` colliding branch. On paper: final `||psi||^2 = 0` instead of `1` (`|1 - ||psi||^2| = 1.0`). Must turn G1 RED. **FAILS** if G1 passes.
- **P-G2 (wrong Hadamard mode `U(8, 0, 2)` on G2).** Carrier: comparing `frame::<32>(32, [8, 0, 2])` against `-i H`; active sector: `C(pi/8)` vs `C(pi/4)`. On paper: non-equal (`||U(8,0,2) - (-i H)||_2 > 0.3`). Must turn G2 RED. **FAILS** if G2 passes.
- **P-G3 (checked `i64` overflow on G3).** Carrier: `i64::MAX + 1` and `(1i64 << 32) * (1i64 << 32)` in Tier B3 WASM and Rust; active sector: overflow trap path. On paper: both MUST trap. **FAILS** if either returns without trapping.
- **P-G4 (site-dependent defect breaking translation invariance on G4).** Carrier: replacing `y_0` by `I_2` at site `0` only in `T_walk` on `L = 4`; active sector: commutator `[T_defect, T_shift]`. On paper: `[T_defect, T_shift] != 0`. Must turn G4 RED. **FAILS** if G4 reports translation invariance.
- **P-G5 (mid-run projective measurement of `(w_0, w_1)` on G5).** Carrier: decohering `|w><w'|` (`w != w'`) on `(A_0, A_1)` before `H^(x 2)` at `x = 16` in S3; active sector: cross-input coherence. On paper: fidelity `F` drops from `1` to `1/4 = 0.25` (`1 - F = 0.75`). Must turn G5 RED. **FAILS** if `1 - F <= 1e-6`.
- **P-G6 (frozen 3D walk `t = 0` on G6).** Carrier: `Walk3::new()` at `t = 0` passed to G6; active sector: spatial variance `m2`. On paper: `reach = 0 != 24` and `m2 = 0`. Must turn G6 RED. **FAILS** if G6 passes.

### Line plants (P1 to P3)

- **P1 (same-parity rails `x_A in {2, 4}`, `x_B in {8, 10}` on S1).** Carrier: S1 ballistic scattering with even-only rails instead of even/odd rails; active sector: collision parity. On paper: ALL FOUR `(w_A, w_B)` pairs collide once -> `U_rail = -i I_4`, `(G_1, G_2) = (1, 3)` EXACT, `C_max = 0`. Must fire `S1-PRODUCT`. **FAILS** if S1 fires `S1-ENTANGLING`.
- **P2 (zero coupling `K(0) = I_4` on S2).** Carrier: `T_walk` with `K(0) = I_4` on `L = 4` and `L = 6`; active sector: nearest-neighbor entanglement. On paper: `T_walk(g=0)^2 |0>^(x 6) = |0>^(x 6)` fails stabilizer `X_{j-1} Z_j X_{j+1}` (`<X_{j-1} Z_j X_{j+1}> = 0 != 1`) and `CZ` output has `(G_1, G_2) = (1, 3)`, `C_max = 0`. Must fire `S2-MISS`. **FAILS** if S2 passes.
- **P3 (dropped `V_contact` co-location `CZ` on S3).** Carrier: S3 `U_stat^16` with `V_contact = I` (`K_occ(0)`); active sector: two-walker entanglement in Toffoli. On paper: `A_0, A_1` decouple from `B`, `B` lands in the same state on all `4` inputs (`NAND` takes `1` on `3` inputs and `0` on `1` input -> fails on `>= 1` input, specifically `1/4` or `3/4` wrong). Must fire `S3-MISS`. **FAILS** if `4/4` pass.

## Kills

- **K-GATE:** Any gate G0–G6 is RED or any plant P-G0–P-G6 or P1–P3 is not CONVICTED -> `NOT READ`.
- **K-S1:** `S1-PRODUCT` or `S1-DISPERSED` fires. Pure translation-invariant `Walk3` ballistic scattering fails to localize or entangle.
- **K-S2:** `S2-MISS` fires. `T_walk` fails to match Raussendorf's 1D QCA or execute `T * H` and `CZ`.
- **K-S3:** `S3-MISS` fires. Time-independent 3-particle spatial walk `U_stat^16` fails to evaluate `NAND(w_0, w_1)` on `4/4` inputs.

## Staked lines and branches

Within each line, branches are tested top-to-bottom; **exactly one branch fires per line**.

### Line S1 — Autonomous translation-invariant `Walk3` ballistic scattering & flat-band cage

| branch | condition (first that applies) | what it says |
|---|---|---|
| **S1-ENTANGLING** | Arm E `U_rail(pi/4)` has `0` dispersion, `(G_1, G_2) = (0, 1)` EXACT (`C_max = 1`); Arm S across `G_S1` has `C_max(g) > tol_Cmax` and `|C_max(g) - sin(2 g)| <= tol_short`; flat-band cage returns to `-|x=8,0>` at `t=2` and `+|x=8,0>` at `t=4` EXACT | translation-invariant `Walk3` ballistic parity scattering executes an exact perfect entangler with zero dispersion, and the flat-band slice traps localized states with exact period 4 |
| **S1-PRODUCT** | `0` dispersion, and Arm E has `(G_1, G_2) = (1, 3)` or `(-1, -3)` EXACT (`C_max = 0`) | dispersionless ballistic transport without entanglement |
| **S1-DISPERSED** | nonzero weight outside output ports `(6 + w_A, 4 + w_B)` or flat-band cage leaks outside `x = 8` at `t = 2` | spatial dispersion destroys localized rail encoding |
| **S1-OPEN** | none of the above | unexpected partial entanglement or anomaly; printed for amendment |

### Line S2 — Translation-invariant 1D Walk-QCA (Raussendorf 2005)

| branch | condition (first that applies) | what it says |
|---|---|---|
| **S2-UNIVERSAL-QCA** | `T_walk == e^{-i L pi/4} T_Raussendorf` EXACT on `L = 4, 6`; `T_walk^2 |0>^(x 6)` has exact `+1` eigenvalue on all `6` cluster stabilizers `X_{j-1} Z_j X_{j+1}`; `L = 4` `T * H` passes all `4` inputs x `4` outcomes EXACT; `L = 6` `CZ` has `(G_1, G_2) = (0, 1)` EXACT; `T_walk` is Clifford (`is_clifford = true`, `M_2 = 0`); `T_walk_nc(y x, pi/4)` is non-Clifford (`is_clifford = false`, `M_2(T_walk_nc^2 |0000>) > tol_magic`) | the walk's uniform 32-grid frame `y` plus read dilation `K(pi/4)` equals Raussendorf's universal 1D QCA exactly (universal under product initial-state encoding + fixed `Z`-readout), while `y * x` leaves the Clifford group purely unitarily in 1 step |
| **S2-CLIFFORD-ONLY** | `T_walk` matches Raussendorf and passes `T * H` and `CZ`, but `T_walk_nc` stays Clifford or has `M_2 <= tol_magic` | QCA universality holds via MBQC/initial states, while `y * x` QCA fails to generate magic |
| **S2-MISS** | any of the Raussendorf identity, cluster stabilizers, `T * H`, or `CZ` checks fails | translation-invariant Walk-QCA fails |

### Line S3 — Time-independent 3-particle spatial walk (`NAND` pipeline, Childs–Gosset–Webb 2013)

| branch | condition (first that applies) | what it says |
|---|---|---|
| **S3-EXACT-NAND** | `U_stat^16` on full `46,656`-state spatial Hilbert space lands in `-zeta_8^3 |x=16, w_0; x=16, w_1; x=16, NAND(w_0, w_1)>` EXACT in `Cyc<8>` on `4/4` inputs with `0` amplitude on all `46,655` other basis states | time-independent 3-particle spatial walk executes exact coherent `NAND(w_0, w_1)` with zero external clock and zero external routing |
| **S3-PHASE-NAND** | `4/4` inputs land at `x = 16` in the right rail state `NAND(w_0, w_1)` with `0` leakage, but with a different phase from `-zeta_8^3` | exact `NAND` up to phase difference |
| **S3-MISS** | at least one of the `4` inputs fails rail state or leaks outside `x = 16` | static spatial pipeline fails |

## What each outcome says about complexity

- **S1** (`S1-ENTANGLING`) proves that the completely uniform, translation-invariant, time-independent `Walk3` + local `K_occ` produces dispersionless ballistic transport and an exact perfect entangler (`CZ`-class), while staying diagonal in the rail basis (inside a sub-class of P without rail mixing).
- **S2** (`S2-UNIVERSAL-QCA`) proves that the completely translation-invariant, time-independent 1D Walk-QCA `T_walk = (bigotimes_j y_j)(prod_j K_{j,j+1}(pi/4))` equals Raussendorf's 1D QCA `T_Raussendorf` exactly. Under polynomial-length product initial-state program encoding and adaptive/byproduct-tracked Pauli readout, Raussendorf (2005) proves this QCA is **universal for BQP** with **zero external gate clock and zero spatial defects**. Without non-Clifford initial states or measurement, `T_walk` is Clifford (Gottesman–Knill, inside **P**); replacing `y` by `y * x` breaks the Clifford boundary purely unitarily in 1 step while preserving full space-time translation invariance.
- **S3** (`S3-EXACT-NAND`) proves that a time-independent multi-particle spatial walk (`U_stat^T`, zero external clock, zero external routing) built from `Walk3` ballistic shifts `S_3(2)`, static 32-grid rail couplings (`H, T, T^dag, X`), and local co-location contact `K_occ(pi)` executes exact universal classical (`NAND`) and Clifford+T quantum logic (`Toffoli`) in the Childs (2009) / Childs, Gosset and Webb (2013) **BQP** spatial-walk model.
- **Honesty about P and NP:** Every regime in BARRINGTON-3 sits in **BQP** (or **P** for the purely Clifford sub-regime). Removing the external clock and router moves the control inside space and initial states; it does not enlarge the complexity class beyond BQP and does not bear on P against NP.

## Credit and prior art

Checked against `PRIOR_ART.md` in this worktree (`M-SCREEN-SCOPE-UNSTATED`: search scope is `PRIOR_ART.md` and `conformance/omega/BARRINGTON2_RESULTS.md`; newly cited QCA/walk papers below are bibliographic records until read in full and entered in `PRIOR_ART.md`).

- **Raussendorf (2005):** R. Raussendorf, "Quantum cellular automaton for universal quantum computation", *Phys. Rev. A* 72, 022301 (2005), arXiv:quant-ph/0505122. Introduced the translation-invariant 1D QCA `H^(x L) prod CZ` and proved BQP universality via program-in-initial-state encoding. Convergent finding credited by name.
- **Raussendorf and Briegel (2001):** R. Raussendorf and H. J. Briegel, "A one-way quantum computer", *Phys. Rev. Lett.* 86, 5188 (2001). Measurement-based quantum computation on cluster states.
- **Childs (2009):** A. M. Childs, "Universal computation by quantum walk", *Phys. Rev. Lett.* 102, 180501 (2009), arXiv:0806.1972. Universal computation by time-independent quantum walk on a static graph.
- **Childs, Gosset and Webb (2013):** A. M. Childs, D. Gosset, and Z. Webb, "Universal computation by multiparticle quantum walk", *Science* 339, 791 (2013), arXiv:1205.3782. Universal BQP computation by time-independent multi-particle quantum walks with local two-particle interactions.
- **Leone, Oliviero and Hamma (2022):** L. Leone, S. F. E. Oliviero, and A. Hamma, "Stabilizer Rényi entropy", *Phys. Rev. Lett.* 128, 050402 (2022), arXiv:2106.12587. Definition of the stabilizer Rényi-2 magic measure `M_2`.
- **Standing credits in `PRIOR_ART.md`:** Cedzich, Joye, Werner and Werner (2025) and Fillion-Gourdeau, MacLean and Laflamme (2017) (C1, C2); Barrington (1989) and Ablayev, Moore and Pollett (2002) (C13); Giles and Selinger (2013) (C29); Nielsen and Chuang (2000), Kraus (1983), Stinespring (1955) (C37, C38); Gottesman (1998).

**What is ours to check:** that the walk's own `Walk3` axis-wave slice executes an exact autonomous parity-collision perfect entangler while its flat-band slice traps localized walkers with period 4; that one single 32-grid frame `y = U(0, 4, 0)` plus the read dilation `K(pi/4)` equals Raussendorf's 1D universal QCA up to exact global phase `e^{-i L pi/4}` while `y * x` leaves the Clifford group in 1 uniform step; and that one fixed time-independent 3-particle spatial walk built from `S_3(2)`, static 32-grid rail couplings, and `K_occ(pi)` evaluates `NAND(w_0, w_1)` on the full `46,656`-state spatial Hilbert space bit for bit on Tier B3 WebAssembly and Rust.
