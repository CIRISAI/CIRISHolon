# BARRINGTON line summary: what the walk computes, under what resources, and what that says about P and NP

**Line record:** Six gated campaigns — `BARRINGTON-1` (`be362cc6`), `BARRINGTON-2` (`c8f7505d`), `B2-BRIDGE` (`c82466ad`), `BARRINGTON-3` (`eb40d359`), `BARRINGTON-4` (`e5547b14`), and `BARRINGTON-5` (`95871935`) — run across hand-written WebAssembly kernel tiers (`kernel.wasm`, `b2.wasm`, `b3.wasm`, `0` imports) and exact Rust referees (`Z[zeta_32]`, `Z[omega][1/2]`, `i128`), with every gate GREEN and every planted fault CONVICTED (`35/35` gates GREEN, `46/46` planted faults/sub-faults CONVICTED across the line).

---

## 1. What the walk computes (smallest piece first)

1. **One thing, one frame (`S1`, `B2-BRIDGE`).** A single two-component pattern on the walk moves one cell per frame in three directions in turn (`U(k) = A B C B A`). In Fourier space, the certified `S1` kernel (`kernel.wasm`) realizes every single-mode `32`-grid `SU(2)` frame `U(k)` identically (`32,768 / 32,768` modes exact, `0` differing coefficients; matching `b2.wasm` to `8.882e-16` and `holon-qasm` to `2.220e-16`). Left alone at one momentum `k`, powers of one frame commute and compute nothing beyond a single rotation.
2. **One thing, frames chosen from outside (`BARRINGTON-1`, `BARRINGTON-4` R1).** When an outside hand chooses which grid mode's frame to apply at each step, non-commuting frames build an exact `AND` gate from their commutator `c = a b a^-1 b^-1` (credit Barrington 1989; Ablayev, Moore and Pollett 2002):
   - On the full `4`-grid (`64` modes), frames generate the quaternion group `Q_8` (order `8`, derived series `[8, 2, 1]`, `4,096 / 4,096` depth-2 nested commutators equal `+I_2`, `0 / 8` order-3 elements). It computes only **`AC^0[2]`** and provably cannot compute `MOD_3` (Barrington and Thérien 1988; Razborov 1987; Smolensky 1987).
   - On the axis-only `8`-grid (`<a, y, u4>`), frames generate the binary octahedral group `2O` (order `48`, derived series `[48, 24, 8, 2, 1]`), computing **`ACC^0[6]`**.
   - From the full `8`-grid (`U(4,4,4)`) and `32`-grid (`<a, y, x>`) upward, frames generate a dense non-solvable subgroup of `SU(2)` and evaluate depth-`d` `NAND` trees in `6 * 4^d - 5` frames (`19, 91, 379, 1531, 6139` for `d = 1..5`, checked exact on every input through `d = 4` = `65,536` inputs and `65,538` inputs at `d = 5`), computing all of **`NC^1`**.
3. **Two things, one local contact (`BARRINGTON-2`, `B2-BRIDGE`).** Adding the reversible unitary dilation of the walk's own read, `U_read(n, g) = exp(-i g (n . s_A) (x) s_{1,B})` (`PRIOR_ART.md` row C38, conjugated by `y = U(0, 4, 0)` to `K(g) = exp(-i g s_3 (x) s_3)`), lets one thing control another without an outside input-dependent choice:
   - At `g = pi/4` (Arm E), fixed static schedules build exact controlled frames `W(a), W(x), W(y), W(c)` in `Z[zeta][1/2]`, sit at exact perfect-entangler Makhlin invariants `(G_1, G_2) = (0, 1)` (`C_max = 1`), leave the Clifford group via the eighth-turn `x = U(0, 0, 2)`, generate a dense subgroup of **`SU(4)`** (Brylinski and Brylinski 2002 Theorem 4.1), and run a static-tape `NAND_2` (`93` ops, `16/16` exact) and `NAND_3` (`381` ops, `256/256` exact) in coherent superposition (`H^(x 4)` fidelity exact `1`).
   - At every weak coupling `g in {0.01, 0.02, 0.05, 0.1, 0.2, 0.5}` (Arm S) and at every coupling derived directly from the certified `S1R` kernel's read keep `e(T, t) = (1 - h/2)/(1 + h/2) = cos(2 g)` -> `g_S1R(T, t) = arctan(sqrt(h/2))` (`g_max = 0.297123` rad at `T = 16`, down to `0.019134` rad at `T = 4096`, verified to `9.158e-14`), `K(g)` stays strictly entangling (`C_max = sin(2 g) >= 0.019999`), generates dense `SU(4)`, and meets the contact-quantization bound `||W_S(f) - C(f)||_2 <= g / 2` with `m(g) = round((pi/4) / g)` contacts.
   - **What the certified `S0`–`S4` kernel already has and what stays explicit (`B2-BRIDGE`):** `S1` natively realizes every single-thing `U(k)`, and `S1R` derives `g_S1R(T) <= 0.297123` rad (leaving an explicit single-beat gap `Delta_g = 0.488276` rad to `pi/4`). Auditing all `101` exports of unmodified `kernel.wasm` shows no `S0`–`S4` tier carries a two-spinor tensor register `(C^2) (x) (C^2)`; universal two-thing computation on top of `S0`–`S4` names the smallest explicit extension set **`{E-SHIFT, E-BATH, E-COUP}`** (momentum-mode switching, kept coherent bath/second spinor, and coherent two-spinor contact). Across all `108` two-qubit Clifford+T distributions plus `NAND_1` and `NAND_2`, isolated `b2.wasm` matches the independent QVM (`holon-qasm` + `holon::stabrank`) to `<= 1.354e-14` (`0` ring error on `Magic`).
4. **The outside hand removed in full (`BARRINGTON-3`).** Moving both the gate clock and pair routing inside space and initial states with zero external time-dependent control:
   - **Ballistic scattering (`S1`):** `4` uniform translation-invariant steps `K_occ(2 g) (S_3(2) (x) S_3(2))` on `L = 16` give dispersionless entangling scattering (`(G_1, G_2) = (0, 1)` exact at `g = pi/4`, `(cos^2 2g, 1 + 2 cos^2 2g, sin 2g)` across `g in {0.05, 0.2, 0.5}`), alongside the exact flat-band cage `F_cage` returning at `t = 2, 4`.
   - **1D Walk-QCA (`S2`):** One fixed translation-invariant step `T_walk = (bigotimes_j y_j) (prod_j K_{j,j+1}(pi/4))` equals the 1D cluster-generating Clifford QCA `T_CQCA = H^(x L) prod CZ` up to global phase (`16/16` columns on `L = 4`, `64/64` on `L = 6`), builds exact `1D` cluster stabilizers in `2` steps, executes exact teleported `T * H` and mediated `CZ` (`(G_1, G_2) = (0, 1)`), and under uniform `y * x` leaves the Clifford group in `1` step with exact stabilizer Rényi-2 magic `M_2 = 4 log_2(4/3) = 1.660150` (`S_4 = 81/256`) (credit Raussendorf 2005; Raussendorf and Briegel 2001).
   - **Time-independent 3-particle spatial walk (`S3`):** Repeated application `U_stat^16` of one zero-argument spatial step on the full `36^3 = 46,656`-state 3-particle Hilbert space evaluates `NAND(w_0, w_1)` identically on `4/4` inputs in `Z[omega][1/2]` (`0` amplitude on all `46,655` other states, coherent post-`H^(x 2)` fidelity `F = 1` vs `F = 1/4` under decoherence), achieving universal **`BQP`** in the multi-particle spatial-walk model (credit Childs 2009; Childs, Gosset and Webb 2013; Lovett et al. 2010).

---

## 2. Under what resources (exact complexity placement)

Every resource setting of the walk and its read sits in a known complexity class at or below **`BQP`** (or **`BQP/poly`** with non-uniform per-step cut advice):

| Resource setting | Exact class | Witness / theorem | Record |
|---|---|---|---|
| Constant-time `T = O(1)` local walk (`v <= 1` cell/frame) | **`QNC^0`** (`T >= (n^{1/D}-1)/2 = Omega(n^{1/D})` for `n`-input functions) | `OffsetWalk.speed_bound`; `Walk3` light cone (`7/32, 9/128`, exact `0` outside); Bravyi, Gosset and König (2018) | `BARRINGTON-4` R6 |
| 1-thing external frames on full `4`-grid (`Q_8`) | **`AC^0[2]`** (`MOD_3 notin AC^0[2]`) | `[8, 2, 1]`, `4,096/4,096` depth-2 trivial, `0/8` order-3; Barrington & Thérien (1988); Razborov (1987); Smolensky (1987) | `BARRINGTON-4` R1, `BARRINGTON-5` N3 |
| 1-thing external frames on `Z_3` beat phases | **`ACC^0[3]`** | `Z_3 = <exp(2 pi i Q_3)>` exact order `3` | `BARRINGTON-4` R5 |
| Returning subspace of `32`-lattice (`6,208` modes, `lcm = 96`) | **`ACC^0[3]`** (binary `T`), **`AC^0`** (unary `T`) | `U(m)^96 = +I_2` (`<= 6.661e-14`), `3 \| 96`, `MOD_3 notin AC^0` (Furst–Saxe–Sipser 1984; Håstad 1986) | `BARRINGTON-5` N2 |
| 1-thing external frames on axis-only `8`-grid (`2O`) | **`ACC^0[6]`** | `[48, 24, 8, 2, 1]`, `4/4` trivial in `G^(3)`; Barrington & Thérien (1988) | `BARRINGTON-4` R1, `BARRINGTON-5` N3 |
| Rank-1 read (`J_3`) / abelian single-particle `U(1)^3` (`Q_3`-conserving) | **`TC^0`** (bounded precision) | `J_3^2 = 3 J_3` exact; `[U_1, U_2] = 0` (`0.000e0`); Smolensky (1987) | `BARRINGTON-4` R5 |
| 1-thing external frames on full `8`- or `32`-grid (`<a, y, x>`) | **`NC^1`** | Dense `SU(2)`, `nand_tree(d, 0)` exact in `6 * 4^d - 5` frames; Barrington (1989) | `BARRINGTON-1`, `BARRINGTON-4` R1, `BARRINGTON-5` N3 |
| Single-particle return trace `Tr(F_0^T)` (`T` unary) / pure Clifford QCA `T_walk` | **`P` / `GapL`** (trace); **`P`** (Clifford QCA) | Exact 1D Chebyshev factorization (`\|diff\| <= 1.637e-11`); Gottesman–Knill | `BARRINGTON-3` S2, `BARRINGTON-5` N2 |
| Multi-thing unitary walk (`B2`, `B3` S3, encoded `Q_tot = 1/3` dual-rail) | **`BQP`** | Dense `SU(4)` (Brylinski & Brylinski 2002); `U_stat^16` `NAND`; Bacon et al. (2000), Kempe et al. (2001) | `BARRINGTON-2`, `BARRINGTON-3`, `BARRINGTON-4` R5 |
| Multi-thing walk + linear CPTP read `R_n(e)` + Born bath readout (`Z` or `Y`) | **`BQP`** (NOT `PostBQP = PP`) | Choi CPTP (`3.331e-16`), Stinespring (`9.142e-17`), `16/16` trace contraction; `Z`-readout state-independent, `Y`-readout linear POVM (`2.220e-16`); Aaronson `PP` gadget `P_Born = 4^{-(n-1)}` (`1/64, 1/1024, 1/16384`); Aharonov, Kitaev & Nisan (1998); Aaronson (2005) | `BARRINGTON-4` R2, R3 |
| Choosing 1 cut from `2,048` / choosing a cut per step (depending on `n`) | **`BQP`** (`O(1)` = `11` bits) / **`<= BQP/poly`** | All `5` cyclic starts conjugate (`6.474e-16`), refinements equal `F_0` (`3.511e-16`), `StraightLine.step12_cuts_one_walk` | `BARRINGTON-4` R4 |

---

## 3. What this says about P and NP — and what it does not

**Plain answer:** The walk computes up to **`BQP`** (and **`NC^1`** on a single two-component thing). Its structure proves clean unconditional lower bounds **below `NC^1`** (`AC^0[2]`, `ACC^0[6]`, `QNC^0`) and gives exact physical laws (light-cone delay `Omega(n^{1/D})`, `7.873431%` per-beat upkeep for dissipative held states, `lcm = 96` return period on the `32`-lattice). **It does not resolve P against NP, does not place NP inside BQP, and does not separate P from NP.**

Every candidate linking the walk's eight structural facts to P vs NP was tested directly in `BARRINGTON-4` and `BARRINGTON-5` and came back with an exact, honest negative:

1. **No super-polynomial speedup (`PostBQP` / `#P` blocked):**
   - The walk's read is a linear CPTP contraction (`R2`), not a nonlinear gate (ruling out Abrams and Lloyd 1998).
   - Reading the bath gives ordinary Born measurement (`BQP`), not postselection (`PostBQP = PP`, Aaronson 2005): simulating postselection on the walk pays an exponential sampling overhead `P_Born = 4^{-(n-1)}` (`R3`).
   - Multi-particle phase-oracle return amplitudes `<0^n| U_f |0^n> = 1 - 2 s / N` encode `#P` counts (`Valiant 1979`), but Born sampling sees a `4/N - 4/N^2` gap (`0.234375`, `0.0615234375`, `0.01556396484375` at `n = 4, 6, 8`), requiring `Omega(2^{n/2})` queries (`BBBV 1997`) and staying inside `BQP subseteq AWPP subseteq PP subseteq P^{#P}` (Adleman, DeMarrais and Huang 1997; Fortnow and Rogers 1999) (`N2`).
2. **No thermodynamic lower bound on NP search (`N1`):**
   - The `7.873431%` per-beat upkeep (`RENT-CUT-1`, `rho_ss = 0.113704892949`, `rent = 8.952475828795e-3`) scales strictly linearly with held time (`U(100)/U(10) = 10` to `3.553e-15`, `U(1000)/U(100) = 10` to `1.776e-15`). It is a constant-factor dissipation rate `Theta(T)` on non-unitary held patterns, not a super-polynomial penalty on `NP`.
   - Moreover, on the unitary walk (`h = 0`), Bennett compute–copy–uncompute runs a `6`-qubit 2-CNF SAT verifier with `0.000e0` unitarity error, `8/8` exact truth table, and **`0.0` bits** erased (`S_vN(rho_{3,4}) = 1.602e-16` bits vs `1.500000000000000` bits without uncomputation) (Landauer 1961; Bennett 1973, 1982).
3. **No single-particle `#P` hardness (`N2`):**
   - On the `32`-lattice, single-particle return modes (`6,208` of `32,768`, periods `{1, 2, 3, 4, 6, 8, 16, 32}`) are `96`-periodic (`ACC^0[3]` in binary `T`), and full return traces `Tr(F_0^T)` factor identically into 1D Chebyshev sums cubed (`|diff| <= 1.637e-11`), placing single-particle return counting in **`P` / `GapL`** (unary `T`).
4. **No circuit lower bound reaching `P` vs `NP` (`N3`, `R6`):**
   - Commutator depth yields exact unconditional lower bounds only for solvable finite grids below `NC^1` (`Q_8` in `AC^0[2]`, `2O` in `ACC^0[6]`), collapsing to `NC^1` once the `8`-/`32`-grid becomes non-solvable.
   - Nisan's (1991) exponential non-commutative ABP lower bound fails on the walk because `2x2` walk frames obey the Amitsur–Levitzki (1950) minimal polynomial identity `S_4(a, y, x, c) == 0` identically in exact `Cyc<32>` (PI-degree `2`) and Boolean inputs evaluate commutatively.
   - The walk's speed limit `v <= 1` cell/frame forces only a polynomial latency bound `T >= (n^{1/D} - 1)/2 = Omega(n^{1/D})` (`R6`).
5. **Blocked by all three complexity barriers (`N4`):**
   - **Relativization** (Baker, Gill and Solovay 1975; BBBV 1997): all gate closures, CPTP dilations, Bennett simulations, and oracle query bounds hold relative to every oracle `O`.
   - **Natural Proofs** (Razborov and Rudich 1997): any lower-bound property separating hard Boolean functions from local walk invariants is constructive (`2^{O(n)}` from truth table) and large (holds for almost all random Boolean functions), so under standard PRFs it cannot prove `P/poly` lower bounds.
   - **Algebrization** (Aaronson and Wigderson 2009): every algebraic identity of the walk (`U(k) in SU(2)`, `cos omega = c_1 c_2 c_3`, `J_3^2 = 3 J_3`, `S_4 = 0`, Chebyshev trace factorization) holds over low-degree algebraic extensions `A~` of any oracle `A`.

---

## 4. Complete campaign index

| Campaign | Frozen stake | Results commit | Gates | Plants | Branches fired |
|---|---|---|---|---|---|
| **BARRINGTON-1** | `59f0b2ce` | `be362cc6` | `3/3` GREEN | `1/1` CONVICTED | `OUTCOME A` (`NC^1`, `6 * 4^d - 5` exact through `d = 5`) |
| **BARRINGTON-2** | `ac950742` | `c8f7505d` | `8/8` GREEN | `11/11` CONVICTED | `C1-EXACT/C1-S-BAR`, `C2-PERFECT/C2-S-ENTANGLING`, `C3-UNIVERSAL/C3-S-UNIVERSAL`, `C4-EXACT/C4-S-BAR` |
| **B2-BRIDGE** | `33794853` (+ Amend 1 `3ed7c9e0`) | `c82466ad` | `7/7` GREEN | `10/10` CONVICTED | `L1-THREEWAY-EXACT`, `L2-DERIVED-AND-GAP`, `L3-EXTENSION-NAMED-AND-QVM-MATCH` |
| **BARRINGTON-3** | `b890ec69` | `eb40d359` | `7/7` GREEN | `10/10` CONVICTED | `S1-ENTANGLING`, `S2-CQCA-AND-MAGIC`, `S3-EXACT-NAND` |
| **BARRINGTON-4** | `2b3c24d3` | `e5547b14` | `6/6` GREEN | `7/7` CONVICTED | `R1-NC1-AND-ACC0`, `R2-BQP-EXACT`, `R3-MEASUREMENT-ONLY-BQP`, `R4-BQP-CONSTANT-CUTS`, `R5-RANK1-TC0-THIRDS-ENCODED-BQP`, `R6-LIGHTCONE-POLY-BOUND` |
| **BARRINGTON-5** | `9d2e5a8b` | `95871935` | `4/4` GREEN | `7/7` CONVICTED | `N1-PHYSICAL-UPKEEP-NOT-NP`, `N2-SINGLE-P-MULTI-BQP-NOT-SHARPP`, `N3-SUB-NC1-AND-PI2-BARRIER` |
