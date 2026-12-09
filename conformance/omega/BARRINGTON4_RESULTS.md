# BARRINGTON-4 results: exact complexity placement of the walk across six resource regimes

**Campaign:** BARRINGTON-4 (frozen stake `conformance/omega/BARRINGTON4_STAKE.md`, commit `2b3c24d3`, zero amendments; blind adversarial review `conformance/omega/BARRINGTON4_REVIEW.md`, commit `ff5b4f99`).  
**Instrument of record:** Zero-dependency Rust exact referee `engine/crates/holon-closure/src/barrington4_ref.rs` and driver `engine/crates/holon-closure/examples/barrington4.rs`, reusing `frames_exact::{Cyc, Mx, frame}`, `barrington2_ref::{Mx4, check_su2_density_exact}`, and `walk3::Walk3` (bit-for-bit gated to Tier S1 `kernel.wasm` in `S1_RESULTS.md` / `B2_BRIDGE_RESULTS.md` and Tier B2 `b2.wasm` in `BARRINGTON2_RESULTS.md`). Raw run record: `conformance/omega/BARRINGTON4_RUN.txt`.

## Headline finding

Every physical resource regime of the walk and its read sits inside **`BQP`** (or strictly below: `TC^0`, `ACC^0[2]`, `ACC^0[3]`, `ACC^0[6]`, `NC^1`, `QNC^0`), and at most **`BQP/poly`** under non-uniform per-step cut advice. The walk's read supplies **ordinary Born measurement (`BQP`)**, NOT free postselection (`PostBQP = PP`, Aaronson 2005): under `U_read(n, g) = exp(-i g (n . s_A) (x) s_{1,B})`, `Z`-basis bath readout is state-independent (`<= 1.110e-16`), `Y`-basis bath readout gives the linear POVM `E_{+-i} = (I -+ sin(2 g)(n . s_A))/2` (`<= 2.220e-16`), and Aaronson's `PP` majority gadget requires joint postselection on `(|0^n>, flag = 1)` whose physical Born probability decays exponentially as `2^{-(2n-2)} = 4^{-(n-1)}` (`1/64, 1/1024, 1/16384` at `n = 4, 6, 8`, err `<= 1.388e-17`). None of the six placements resolves P against NP.

**Gates:** `6/6` GREEN (`C0–C5`). **Planted faults:** `7/7` sub-faults CONVICTED (`P-C0`, `P-C1`, `P-C2a`, `P-C2b`, `P-C3`, `P-C4`, `P-C5`).  
**Staked branches fired:**
- **R1:** `R1-NC1-AND-ACC0`
- **R2:** `R2-BQP-EXACT`
- **R3:** `R3-MEASUREMENT-ONLY-BQP`
- **R4:** `R4-BQP-CONSTANT-CUTS`
- **R5:** `R5-RANK1-TC0-THIRDS-ENCODED-BQP`
- **R6:** `R6-LIGHTCONE-POLY-BOUND`

---

## Phase 1: Gates (C0–C5) and Planted Faults (P-C0–P-C5)

All six gates ran GREEN and all seven planted sub-faults were CONVICTED before any staked line was read (`K-GATE` passed).

| Gate | Status | Key metric | Planted fault | Plant verdict | Plant metric |
|---|---|---|---|---|---|
| **C0** | GREEN | `\|Q_8\| = 8`, `\|2O\| = 48`, unitary/mul/inv exact `Cyc<32>` | **P-C0** (`+x = U(0,0,2)` in cap-60 BFS) | CONVICTED | `o2_order = None` (exceeds cap) |
| **C1** | GREEN | `tr_err = 0.000e0`, `tp_err = 0.000e0`, `herm_err = 0.000e0`, `min_eig = 0.000000e0` | **P-C1** (non-CP `diag(0.5, 1, 1)`) | CONVICTED | `min_eig = -0.125000` (`tr_err = tp_err = 0`) |
| **C2** | GREEN | `z_err = 0.000e0`, `y_err = 2.220e-16`, `pz_err = 1.110e-16`, `P_post = (0.0, 0.5)` | **P-C2a** (`K_1 -> 2 K_1` at `g_S1R(16,0)`) / **P-C2b** (drop `\|0^n>` proj) | CONVICTED / CONVICTED | `z_err = 0.257143` / `P_post = (0.984615, 0.984615)` |
| **C3** | GREEN | `u_err = 6.661e-16`, `det_err = 6.661e-16`, `tr_err = 4.441e-16` | **P-C3** (drop second `S_1(1)`) | CONVICTED | `tr_err = 1.630986` (`u_err = det_err = 6.661e-16`) |
| **C4** | GREEN | Exact `i64`: `J_3^2 == 3 J_3`, `tr = 3`, `J_3 v_1 = J_3 v_2 = 0`, `mult(Q_tot=1/3) = 2` | **P-C4** (`J_3 -> 3 I_3`) | CONVICTED | `tr = 9`, `v_1 -> [3, -3, 0]`, `v_2 -> [3, 3, -6]` |
| **C5** | GREEN | `Walk3` (`cycle=false`, `T=4`): `norm_err = 0.000e0`, `reach = 8` half-cells | **P-C5** (freeze at `T=0`) | CONVICTED | `reach = 0` half-cells |

---

## Phase 2: Staked Reads (Lines R1–R6)

### Line R1 — External 1-thing frames -> `R1-NC1-AND-ACC0`
- **Full 4-grid (`64` modes `m_a in {0, 8, 16, 24}` on the 32-grid):** exact `Cyc<32>` BFS yields `Q_8` (`|G| = 8`), exact derived series **`[8, 2, 1]`** (solvable, derived length `2`, quotients `4, 2`) -> **`ACC^0[2]`** (Barrington and Thérien 1988).
- **Axis-only 8-grid (`<a, y, u4>`):** exact `Cyc<32>` BFS yields `2O` (`|G| = 48`), exact derived series **`[48, 24, 8, 2, 1]`** (solvable, derived length `4`, quotients `2, 3, 4, 2`) -> **`ACC^0[6]`** (Barrington and Thérien 1988).
- **Full 8-grid (`U(4, 4, 4)`) and 32-grid (`<a, y, x>`):** `tr(U(4, 4, 4))` has `e = 1` (`sqrt(2)/2`, non-algebraic-integer, cap-60 BFS returns `None`), and `w = y x y^-1 x` has `tr(w).e = 1` with `[w, c w c^-1] != I_2` -> dense non-solvable `SU(2)` -> **`NC^1`** (Barrington 1989; Ablayev, Moore and Pollett 2002).

### Line R2 — Walk + read as only nonunitary step -> `R2-BQP-EXACT`
- **Choi matrix `J(R_{n_S1R}(e))` over `e in {0, 0.5, 29/35, 1}`:** max eigenvalue error vs `{0, 0, (1-e)/2, (1+e)/2}` is **`3.331e-16`**; `min_eig = -2.776e-17 >= -1e-12` (CPTP).
- **Stinespring simulation:** `4`-qubit pure unitary circuit `U_read(e_3, g_2) (y (x) x) U_read(n_S1R, g_1) K(pi/4) |++>|00>` traced over both ancillas matches direct `2`-qubit mixed Kraus evolution to **`9.142e-17`** max entry error.
- **Trace-distance contraction:** **`16/16`** pure-state pairs contract (`16/16` strictly, `max_violation = 0.000e0`), confirming exact **`BQP`** placement (Aharonov, Kitaev and Nisan 1998) and ruling out nonlinear-QM amplification (Abrams and Lloyd 1998).

### Line R3 — Read outcomes vs postselection -> `R3-MEASUREMENT-ONLY-BQP`
- **Bath `Z`-basis readout (`g in {g_S1R(16,0), pi/4}`, 4 probe states):** state-independent `P(0) = cos^2 g, P(1) = sin^2 g` with max error **`1.110e-16`**.
- **Bath `Y`-basis readout:** exact match to `E_{+-i} = (I -+ sin(2 g)(n . s_A))/2` with max error **`2.220e-16`** (Born measurement -> **`BQP`**).
- **Aaronson `PostBQP = PP` majority gadget (joint `|0^n>, flag = 1`):**

| `n` | `N = 2^n` | NO (`s = N/2`) `P_post` | NO `P_Born` | YES (`s = N/2 + 1`) `P_post` | YES `P_Born` | Exact `2^{-(2n-2)}` | Error |
|---|---|---|---|---|---|---|---|
| `4` | `16` | `0.000e0` | `7.81250000e-3` (`1/128`) | `0.500000000000` | `1.56250000e-2` (`1/64`) | `1.56250000e-2` | `1.388e-17` |
| `6` | `64` | `0.000e0` | `4.88281250e-4` (`1/2048`) | `0.500000000000` | `9.76562500e-4` (`1/1024`) | `9.76562500e-4` | `3.253e-18` |
| `8` | `256` | `0.000e0` | `3.05175781e-5` (`1/32768`) | `0.500000000000` | `6.10351562e-5` (`1/16384`) | `6.10351562e-5` | `8.538e-19` |

Physical Born probability decays by exact factor `1/16` per `+2` qubits (`Theta(4^n)` trials), proving the walk's read gives **Born measurement (`BQP`)** and NOT `PostBQP = PP`.

### Line R4 — The 2,048 cuts and coarsest cut -> `R4-BQP-CONSTANT-CUTS`
- Across all `64/64` non-degenerate `4^3` midpoint momenta `k_a = 2 pi (j_a + 1/2) / 4`:
  - All `5` cyclic starts satisfy `U_s(k) = V_s(k) U_0(k) V_s(k)^dag` to **`6.474e-16`** and share trace `2 cos k_1 cos k_2 cos k_3` to **`5.551e-16`**.
  - Genuine refinement cuts `F_6` and quarter-grid `F_7` equal `U_0(k)` identically to **`3.511e-16`** (`StraightLine.step12_cuts_one_walk`).
- Choosing one cut from `2,048` is `11` bits (`O(1)` -> **`BQP`**); choosing a cut per step `t = 1..poly(n)` depending only on `n` gives at most **`BQP/poly`** (`NC^1/poly` on 1 thing).

### Line R5 — Rank-one read and exact thirds -> `R5-RANK1-TC0-THIRDS-ENCODED-BQP`
- **Rank-one read (`J_3`):** exact `i64` `J_3^2 == 3 J_3`, `tr(J_3) == 3`, `J_3 (1, -1, 0) == 0`, `J_3 (1, 1, -2) == 0` -> scalar inner-product chains in **`TC^0 subseteq NC^1`**.
- **Single-particle `Q_3 = diag(0, 1/3, 2/3)`:** arbitrary `Q_3`-conserving unitaries form abelian `U(1)^3` (`||[U_1, U_2]||_max = 0.000e0`, no Barrington AND gate, inside **`TC^0`** at bounded precision; includes `diag(1, -1, 1)` computing `MOD_2 notin AC^0[3]`, Smolensky 1987); finite beat subgroup `Z_3 = <exp(2 pi i Q_3)>` has exact order `3` (`err = 1.554e-15`, inside **`ACC^0[3]`**).
- **Encoded additive `Q_tot` dual-rail sector:** `Q_tot = 1/3` eigenspace has exact multiplicity **`2`** (`{|1/3,0>, |0,1/3>}`); `[U_exch, Q_tot] = 0.000e0`, `[U_ph, Q_tot] = 0.000e0`, `Q_tot,4` on all 4 logical basis states equals `2/3` (`err = 0.000e0`); logical `tr(w_L).e = 1` with `[w_L, c_L w_L c_L^-1] != I_2` in `Cyc<32>` and exact Makhlin `(G_1, G_2) = (0, 1)` in `Cyc<8>` -> full encoded **`BQP`** (Bacon, Kempe, Lidar and Whaley 2000; Kempe et al. 2001).

### Line R6 — Speed-limit light cone vs `NC` and `AC` -> `R6-LIGHTCONE-POLY-BOUND`
- `Walk3::new()` (`cycle = false`, `T = 4`, `norm_err = 0.000e0`, `reach = 8` half-cells = `4` cells):

| Distance `d` (cells) | Half-cells `2 d` | Regime | `\|\|psi(32, 32, 32)\|\|_2` | Exact dyadic |
|---|---|---|---|---|
| `1` | `2` | Inside cone, odd parity (`d !== T mod 2`) | `0.000000000000e0` | `0` |
| `2` | `4` | Inside cone, even parity (`d === T mod 2`) | `2.187500000000e-1` | `7 / 32` |
| `3` | `6` | Inside cone, odd parity (`d !== T mod 2`) | `0.000000000000e0` | `0` |
| `4` | `8` | Exact light-cone front (`d = T = 4`) | `7.031250000000e-2` | `9 / 128` |
| `5` | `10` | Outside light cone (`d > T`) | `0.000000000000e0` | `0` |
| `6` | `12` | Outside light cone (`d > T`) | `0.000000000000e0` | `0` |

- Any Boolean function depending on `n` spatially separated input cells (`OR_n` and `PARITY_n` alike) requires `T >= (n^{1/D} - 1) / 2 = Omega(n^{1/D})` frames (`Omega(n)` in 1D, `Omega(n^{1/3})` in 3D), placing constant-`T` walks in **`QNC^0`** (Bravyi, Gosset and König 2018). Because `Omega(n^{1/D})` is polynomial in `n`, the speed limit does NOT separate `P` from `NP` or `BQP` from `NC`.

---

## Complete Complexity Placement Table

| Regime | Exact class | Witness / theorem | Bears on P vs NP? |
|---|---|---|---|
| R1: 1-thing external frames (full 4-grid) | `ACC^0[2]` (`Q_8`, `[8,2,1]`) | Barrington & Thérien (1988) | No (`subseteq NC^1 subseteq P`) |
| R1: 1-thing external frames (axis 8-grid) | `ACC^0[6]` (`2O`, `[48,24,8,2,1]`) | Barrington & Thérien (1988) | No (`subseteq NC^1 subseteq P`) |
| R1: 1-thing external frames (full 8-/32-grid) | `NC^1` (dense non-solvable `SU(2)`) | Barrington (1989); Ablayev et al. (2002) | No (`subseteq P`) |
| R2: Multi-thing walk + linear CPTP read | `BQP` | Aharonov, Kitaev & Nisan (1998) | No (`BQP` vs `NP` open) |
| R3: Walk + Born readout of bath (`Z` or `Y`) | `BQP` (NOT `PostBQP = PP`) | Aaronson (2005); `P_Born = 4^{-(n-1)}` | No (postselection not physical) |
| R4: Fixed cut of 2,048 / per-step cut choice | `BQP` / `<= BQP/poly` | `StraightLine.step12_cuts_one_walk` | No (`O(1)` / `poly` advice) |
| R5: Rank-1 `J_3` / `U(1)^3` / `Z_3` / additive `Q_tot` | `TC^0` / `TC^0` / `ACC^0[3]` / encoded `BQP` | `Locks.rate_rank_one`; Smolensky (1987); Kempe et al. (2001) | No (`<= BQP`) |
| R6: Speed limit (`v <= 1` cell/frame) | `T >= (n^{1/D}-1)/2`; `QNC^0` at `T=O(1)` | `OffsetWalk.speed_bound`; Bravyi et al. (2018) | No (polynomial bound) |
