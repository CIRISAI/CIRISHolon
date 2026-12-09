# BARRINGTON-5 results: P against NP, using the frame's own structure maximally

**Campaign:** BARRINGTON-5 (frozen stake `conformance/omega/BARRINGTON5_STAKE.md`, commit `9d2e5a8b`, zero amendments; blind adversarial review `conformance/omega/BARRINGTON5_REVIEW.md`, commit `b1738e62`).  
**Instrument of record:** Zero-dependency Rust exact referee `engine/crates/holon-closure/src/barrington5_ref.rs` and driver `engine/crates/holon-closure/examples/barrington5.rs`, reusing `frames_exact`, `barrington4_ref`, `walk3::frame_matrix`, and `held_reads::period`. Raw run record: `conformance/omega/BARRINGTON5_RUN.txt`.

## Headline finding

Using all eight structural facts of the walk maximally — non-commuting `SU(2)` frames, fixed speed limit `v <= 1` cell/frame, exact thirds, three families, finite `32`-lattice closure periods `{1, 2, 3, 4, 6, 8, 16, 32}`, rank-one read, `7.873431%` per-beat upkeep, and `2,048` cuts of the beat — **none resolves P against NP**:

1. **Upkeep (`N1`):** The `7.873431%` per-beat upkeep (`rho_ss = 0.113704892949`, `rent = 8.952475828795e-3`, first-beat loss err `2.776e-17`) scales linearly in steady-state time (`U(100)/U(10) = 10` to `3.553e-15`, `U(1000)/U(100) = 10` to `1.776e-15`). On the reversible unitary walk (`h = 0`), a `6`-qubit Bennett compute–copy–uncompute 2-CNF SAT verifier runs with exact unitarity (`0.000e0`), `8/8` truth table, and `0.0` erased scratch bits (`S_vN(rho_{3,4}) = 1.602e-16` bits vs `1.500000000000000` bits without uncomputation). Upkeep is a linear physical dissipation cost for non-returning held patterns, not a super-polynomial bound on `NP` search.
2. **Closure return counting (`N2`):** Single-particle closure on the `32`-lattice has `6,208` returning modes (`4, 4, 48, 5768, 48, 48, 96, 192`, `0` disagreements against floating point) with `U(m)^P = +I_2` (`<= 1.632e-14`), `min_{1 <= q < P, P >= 2} ||U(m)^q - I_2||_max = 0.195090`, and `U(m)^{96} = +I_2` (`<= 6.661e-14`), placing returning-subspace evolution in `O(1)`-period finite-state (`ACC^0[3]` in binary `T`, `AC^0` in unary `T`). Full single-particle return traces `Tr(F_0^T)` factor exactly into 1D Chebyshev sums cubed (`|diff| <= 1.637e-11` across `T in {1, 2, 3, 4, 6, 8, 12, 16}`, exact `0.0` at odd `T in {1, 3}`), placing them in `P` / `GapL` (unary `T`). Multi-particle `#SAT` counts sit in `<0^n| U_f |0^n> = 1 - 2 s / N` (`<= 4.441e-16`), whose Born gap `4/N - 4/N^2` (`0.234375`, `0.0615234375`, `0.01556396484375` at `n = 4, 6, 8`, err `<= 2.220e-16`) decays exponentially, keeping Born readout in `BQP subseteq AWPP subseteq PP subseteq P^{#P}` (`Omega(2^{n/2})` queries by BBBV 1997).
3. **Commutator AND gate and commutator depth (`N3`):** Finite-grid solvability gives unconditional lower bounds strictly below `NC^1`: `Q_8` collapses at depth `2` (`24/64` depth-1 `-I_2`, `4,096/4,096` depth-2 `+I_2`, `0/8` order-3 elements -> `AC^0[2]`, provably cannot compute `MOD_3`); `2O` collapses `[48, 24, 8, 2, 1]` (`4/4` trivial in `G^(3)` -> `ACC^0[6]`); the `32`-grid reaches `NC^1` (`nand_tree(d, 0)` lengths `19, 91, 379` and exact `4/4, 16/16, 256/256` for `d = 1, 2, 3`). Nisan's (1991) free non-commutative ABP lower bound fails because `2x2` walk frames satisfy the Amitsur–Levitzki (1950) identity `S_4(a, y, x, c) == 0` identically in exact `Cyc<32>` (PI-degree `2`) and Boolean inputs evaluate commutatively.
4. **Barrier audit (`N4`):** Every structural property of the walk relativizes (Baker–Gill–Solovay 1975; BBBV 1997), any lower-bound property separating hard functions from local walk invariants is natural (Razborov–Rudich 1997), and every algebraic identity of the walk algebrizes (Aaronson–Wigderson 2009).

**Gates:** `4/4` GREEN (`D0–D3`). **Planted faults:** `7/7` CONVICTED (`P-D0a`, `P-D0b`, `P-D1a`, `P-D1b`, `P-D2a`, `P-D2b`, `P-D3`).  
**Staked branches fired:**
- **N1:** `N1-PHYSICAL-UPKEEP-NOT-NP`
- **N2:** `N2-SINGLE-P-MULTI-BQP-NOT-SHARPP`
- **N3:** `N3-SUB-NC1-AND-PI2-BARRIER`

---

## Phase 1: Gates (D0–D3) and Planted Faults (7 plants)

All four gates ran GREEN and all seven planted faults were CONVICTED before any staked line was read (`K-GATE` passed).

| Gate | Status | Key metric | Planted fault | Plant verdict | Plant metric |
|---|---|---|---|---|---|
| **D0** | GREEN | `rho_ss = 0.113704892949` (`err = 3.395e-13`), `r = 7.873431%` (`err = 4.056e-9`), `loss_err = 2.776e-17`, `U_err = 0.000e0`, `8/8`, `S_vN = 1.602e-16` | **P-D0a** (omit uncomputation) / **P-D0b** (`a = 0.0`) | CONVICTED / CONVICTED | `S_vN = 1.500000000000` bits / `rho_ss = 1.525e-9` (`err = 1.137e-1`) |
| **D1** | GREEN | Exact `Z[zeta_32]` counts match, `disagree = 0`, `Tr_sum(F_0^2) = -49152.000000` (`err = 7.276e-12`) | **P-D1a** (flip `P = 3` cosine `-4 -> +4`) / **P-D1b** (`Tr_sum(F_0^1)`) | CONVICTED / CONVICTED | `disagree = 96` / `Tr_sum = 0.000000` (`err = 4.915e4`) |
| **D2** | GREEN | `\|Q_8\| = 8`, `\|2O\| = 48`, `nand2_len = 91`, `16/16`, `S_4(a,y,x,c) == 0` exact `Cyc<32>` | **P-D2a** (shared `eval_s4` on `3x3` `E_12,E_22,E_23,E_33`) / **P-D2b** (`a -> id`) | CONVICTED / CONVICTED | `S_4 = +E_13 != 0` / `nand2_ok = 9/16` |
| **D3** | GREEN | `U_err = 4.441e-16`, `amp(s=0) = 1.0` (`2.220e-16`), `amp(s=1) = 0.875` (`2.220e-16`) | **P-D3** (drop second `H^(x 4)`) | CONVICTED | `amp(s=0) = 0.25` (`err = 7.500e-1`), `amp(s=1) = -0.25` (`err = 1.125e0`) |

---

## Phase 2: Staked Reads (Lines N1–N3)

### Line N1 — Upkeep vs Landauer–Bennett and NP -> `N1-PHYSICAL-UPKEEP-NOT-NP`

- **`RENT-CUT-1` (`L = 16, h = 0.02, delta = 0.02, a = 0.01`, `4,000` held beats):**
  - `rho_ss = 0.113704892949` (`|diff| = 3.395e-13 <= 1e-10`)
  - `rent = 8.952475828795e-3`, `r = rent / rho_ss = 7.873431%` (`|diff| = 4.056e-9 <= 1e-6`)
  - First-beat cut: `rho_cut1 = 0.104752417121`, `|(1 - rho_cut1 / rho_ss) - r| = 2.776e-17 <= 1e-12`
  - Steady-state cumulative upkeep `U(T)` over `T` additional held beats:
    - `U(10) = 8.952475828795e-2`
    - `U(100) = 8.952475828795e-1` (`U(100)/U(10) = 10.000000000000004`, err `3.553e-15 <= 1e-12`)
    - `U(1000) = 8.952475828795e0` (`U(1000)/U(100) = 10.000000000000002`, err `1.776e-15 <= 1e-12`)
- **Bennett `6`-qubit reversible 2-CNF SAT verifier (`phi(x_0, x_1, x_2) = (x_0 OR x_1) AND (NOT x_0 OR x_2)`):**
  - With uncomputation: `U_err = 0.000e0`, `8/8` truth table (`4` satisfying `{010, 011, 101, 111}`), `max_norm_err = 0.000e0`, `||rho_{3,4} - |00><00|||_max = 1.110e-16`, `S_vN(rho_{3,4}) = 1.602e-16` bits (`0.0` bits erased).
  - Without uncomputation: `rho_{3,4}` eigenvalues `{0.0, 0.25, 0.25, 0.5}`, `S_vN(rho_{3,4}) = 1.500000000000000` bits (`err = 0.000e0`).
- **Placement:** `7.873431%` upkeep is a linear-in-time physical dissipation rate (`Theta(T)`) for non-returning held patterns, bypassed (`0.0` bits erased) by reversible Bennett execution on the unitary walk (Landauer 1961; Bennett 1973, 1982). It does not bound `NP` search.

### Line N2 — Closure Return Times and `#P` -> `N2-SINGLE-P-MULTI-BQP-NOT-SHARPP`

- **`PERIODS-32` exact `Z[zeta_32]` census:** `{0: 26560, 1: 4, 2: 4, 3: 48, 4: 5768, 6: 48, 8: 48, 16: 96, 32: 192}`, `disagree = 0` against floating point (`P <= 128`).
- **Returning subspace (`6,208 / 6,208` modes):** `max ||U(m)^P - I_2||_max = 1.632e-14`, `min_{1 <= q < P, P >= 2} ||U(m)^q - I_2||_max = 0.195090 > 0.1`, `max ||U(m)^{96} - I_2||_max = 6.661e-14` (`O(1)`-period finite-state: `ACC^0[3]` in binary `T`, `AC^0` in unary `T`).
- **Exact 1D Chebyshev factorization vs Kahan `32,768`-mode `Tr(F_0^T)` sum (`P` / `GapL` in unary `T`):**

| `T` | `Tr_1D(F_0^T)` (exact `i128 / 2^{33}`) | `Tr_sum(F_0^T)` (Kahan `32,768` modes) | `\|diff\|` (bar `1e-8`) |
|---|---|---|---|
| `1` | `0.000000` | `-0.000000` | `1.177e-14` |
| `2` | `-49152.000000` | `-49152.000000` | `7.276e-12` |
| `3` | `0.000000` | `0.000000` | `6.262e-14` |
| `4` | `27648.000000` | `27648.000000` | `3.638e-12` |
| `6` | `-19968.000000` | `-19968.000000` | `3.638e-12` |
| `8` | `15852.000000` | `15852.000000` | `1.637e-11` |
| `12` | `11422.875000` | `11422.875000` | `1.091e-11` |
| `16` | `9032.163757` | `9032.163757` | `3.638e-12` |

- **Multi-particle `#SAT` phase-oracle return amplitude `U_f = H^(x n) O_f H^(x n)` (`s in {0, 1, 3, 7, 8}`):**

| `n` | `N = 2^n` | Max `\|<0^n\| U_f \|0^n> - (1 - 2 s / N)\|` | `P_Born(s=0) - P_Born(s=1)` | Exact `4/N - 4/N^2` | Error |
|---|---|---|---|---|---|
| `4` | `16` | `2.220e-16` | `0.23437500000000` | `0.23437500000000` (`15/64`) | `0.000e0` |
| `6` | `64` | `3.331e-16` | `0.06152343750000` | `0.06152343750000` (`63/1024`) | `2.220e-16` |
| `8` | `256` | `4.441e-16` | `0.01556396484375` | `0.01556396484375` (`255/16384`) | `0.000e0` |

- **Placement:** Single-particle return counting is in `P` / `GapL` (unary `T`); multi-particle `#P` counts sit inside exponentially small return-amplitude shifts inaccessible to `BQP` sampling (`BQP subseteq AWPP subseteq PP subseteq P^{#P}`, Fortnow & Rogers 1999; Adleman, DeMarrais & Huang 1997; `Omega(2^{n/2})` queries, BBBV 1997).

### Line N3 — Commutator Depth and Circuit Lower Bounds -> `N3-SUB-NC1-AND-PI2-BARRIER`

- **`Q_8` (full 4-grid, `|G| = 8`):** `24 / 64` depth-1 commutators equal `-I_2`, `40 / 64` equal `+I_2`; **`4,096 / 4,096`** depth-2 nested commutators `[[g_1, g_2], [g_3, g_4]] == +I_2`; `0 / 8` order-3 elements -> `AC^0[2]`, provably cannot compute `MOD_3` (Barrington & Thérien 1988; Razborov 1987; Smolensky 1987).
- **`2O` (axis-only 8-grid, `|G| = 48`):** exact derived series **`[48, 24, 8, 2, 1]`**; `4 / 4` commutators in `G^(3)` equal `+I_2` -> `ACC^0[6]`.
- **`32`-grid (`<a, y, x>`):** `BARRINGTON-1` `nand_tree(d, 0)` exact in `Cyc<32>`:
  - `d = 1`: length `19` (`6 * 4^1 - 5`), exact `4 / 4`
  - `d = 2`: length `91` (`6 * 4^2 - 5`), exact `16 / 16`
  - `d = 3`: length `379` (`6 * 4^3 - 5`), exact `256 / 256` -> `NC^1` (Barrington 1989).
- **Amitsur–Levitzki `S_4` identity (Nisan 1991 barrier):** `S_4(a, y, x, c) == 0` exact in `Cyc<32>` (shared generic `eval_s4` returns `+E_{13} != 0` on `3x3` matrix units). The walk's `2x2` frames satisfy the PI-degree-2 identity `S_4 = 0` (Amitsur & Levitzki 1950) and evaluate commutative Boolean inputs, breaking Nisan's free non-commutative algebra hypothesis.

---

## Section N4 — Barrier Audit

| Barrier | Citation | Result on the walk's eight structural facts |
|---|---|---|
| **Relativization** | Baker, Gill & Solovay (1975); BBBV (1997) | **Blocked:** all gate closures, CPTP dilations, Bennett simulations, and oracle query bounds hold relative to every oracle `O`. |
| **Natural Proofs** | Razborov & Rudich (1997) | **Blocked:** any lower-bound property separating hard Boolean functions from local walk invariants is constructive (`2^{O(n)}` from truth table) and large (holds for almost all random Boolean functions), so under standard PRFs it cannot prove `P/poly` lower bounds. |
| **Algebrization** | Aaronson & Wigderson (2009) | **Blocked:** every algebraic identity of the walk (`U(k) in SU(2)`, `cos omega = c_1 c_2 c_3`, `J_3^2 = 3 J_3`, `S_4 == 0`, Chebyshev trace factorization) holds over low-degree algebraic oracle extensions `A~`. |
