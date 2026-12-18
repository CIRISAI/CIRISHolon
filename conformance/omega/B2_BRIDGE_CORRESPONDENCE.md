# B2-BRIDGE correspondence: BARRINGTON-2 generators on the certified S0–S4 kernel and the QVM

Companion document to the Rust referee `engine/crates/holon-closure/src/b2_bridge_ref.rs` and the frozen stake `conformance/omega/B2_BRIDGE_STAKE.md` (`33794853`). Maps every generator of BARRINGTON-2 (`U(k)`, `U_read(n, g)`, `K(g)`, `W(a)`, `W(c)`, `W(c^-1)`, `W(y)`, `W(x)`) to the certified S0–S4 kernel (`engine/kernel/kernel.wasm`, `sha256: fcb2b1be...`) and the independent QVM (`holon-qasm` and `holon::stabrank`) under one encoding `E`, deriving the read coupling directly from S1R without assuming `g = pi/4` or `0.0205`, and naming the smallest explicit extension and coupling gap wherever S0–S4 stops.

## 1. One stated encoding `E`

### 1.1 Single-thing spinor (`E_1`: S1 <-> B2 <-> QVM)

- **S1 carrier (`60_walk3.wat` and `80_exact3.wat` in `kernel.wasm`):** A two-component complex spinor `|psi> = (u, d)^T in C^2` at 32-grid momentum mode `m = (m_1, m_2, m_3) in {0..31}^3` (`k_a = 2 pi m_a / 32` per cell, `q_a = k_a / 2 = pi m_a / 32` per half-cell) maps to S1's periodic `64^3` half-cell lattice (`CELLS3`, sites `x in {0..63}^3`) as:
  `E_1(m; |psi>)(x) = (1 / 64^{3/2}) exp(+i (q_1 x_1 + q_2 x_2 + q_3 x_3)) |psi>`.
- **S1 transition law:** One S1 fine frame `F_0 = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` with `S_a(n) psi(x) = P+_a psi(x - n e_a) + P-_a psi(x + n e_a)` satisfies:
  `(F_0 E_1(m; |psi>))(x) = E_1(m; U(m)|psi>)(x)`,
  where `U(m) = A(k_1) B(k_2) C(k_3) B(k_2) A(k_1)`.
- **Impulse-response extraction from unmodified `kernel.wasm`:**
  - `|0>` column: call `w3_init(); w3_frame(1)` (`60_walk3.wat`) or `x3_init(); x3_step()` (`80_exact3.wat`, exact `i32` scaled by `16`). The nonzero amplitudes sit strictly inside `dx, dy, dz in {-2..+2}` (`125` sites around centre `(32, 32, 32)` or `(16, 16, 16)`), and:
    `U(m)|0> = sum_{dx, dy, dz in -2..2} exp(-i (pi/32)(m_1 dx + m_2 dy + m_3 dz)) psi_1(32 + dx, 32 + dy, 32 + dz)`.
    In exact `Cyc<32>` (`zeta_{32} = exp(i pi / 32)`), replacing `exp(-i (pi/32) r)` by `zeta_{32}^{-r}` and `psi_1` by `XC3[16 + dx, 16 + dy, 16 + dz] / 16` reproduces `frame::<32>(32, m)|0>` with zero floating-point rounding on all `32,768` modes.
  - `|1>` column: call `w3_init()`, overwrite `CELLS3[32, 32, 32]` in exported `memory` to `(u = (0, 0), d = (1, 0))`, and call `w3_frame(1)`.
- **Staked 7-generator set `G_1`:**
  `a = U(8, 0, 0) = -i X`, `x = U(0, 0, 2) = e^{-i pi/8} T`, `xi = U(0, 0, 30) = e^{+i pi/8} T^dag`, `y = U(0, 4, 0) = H Z`, `c = U(0, 0, 24) = i Z`, `h_w = U(8, 0, 4) = -i H`, `u4 = U(0, 0, 4) = e^{-i pi/4} S`.
- **QVM (`holon-qasm`):** `|psi> = u|0> + d|1>` on `q[0]`; compared on global-phase-invariant Bloch vector `(<X>, <Y>, <Z>)` and computational probabilities `P(0), P(1)`.

### 1.2 Single-thing read channel (`E_read`: S1R <-> B2)

- **S1R carrier (`a0_read1r.wat` in `kernel.wasm`):** Each of `4,096` momentum modes carries a real 3-vector `f = (f_0, f_1, f_2)` encoding the 1-qubit density matrix `rho(f) = (I + f_0 s_1 + f_1 s_2 + f_2 s_3) / 2`.
- **S1R read step:** On beat `t in {0..T-1}` (`T in {16, 32, 64, 128, 256, 512, 1024, 2048, 4096}`), S1R applies `Read.read n_S1R e(T, t) f = e f + (1 - e)(n_S1R . f) n_S1R` with axis `n_S1R = (N0, 0, 1/2) = R_y(pi/3) e_3` (`N0 = 0x3FEBB67AE8584CAA`, `R_y(theta) = exp(-i (theta/2) s_2)`) and Cayley keep:
  `e(T, t) = (1 - h/2) / (1 + h/2)`, `h(T, t) = (2 / T)(1.5 - t / T)`.
- **Exact coupling derivation from S1R:** Tracing out bath qubit `B` initialized in `|0><0|_B` from B2's Stinespring dilation `U_read(n_S1R, g) = exp(-i g (n_S1R . s_A) (x) s_{1,B}) = (R_y(pi/3) (x) I) U_read(e_3, g) (R_y(-pi/3) (x) I)` acts on `f` as `Read.read n_S1R (cos 2 g)`. Equating `cos(2 g) = (1 - tan^2 g) / (1 + tan^2 g)` to `e = (1 - h/2) / (1 + h/2)` yields:
  `g_S1R(T, t) = (1/2) arccos(e(T, t)) = arctan(sqrt(h(T, t) / 2))`.
  At `t = 0`: `g_S1R(T, 0) = arctan(sqrt(3 / (2 T)))`, measured directly from `kernel.wasm` via `r1_init(T, 15, 2)` (unread) vs `r1_init(T, 15, 0)` (read) by transverse projection least squares:
  `e_meas(T) = (sum_i f_read_perp(i) . f_unread_perp(i)) / (sum_i ||f_unread_perp(i)||^2)`, `g_S1R_meas(T) = (1/2) arccos(e_meas(T))`.
- **Single-beat coupling gap (Kill K-COUP):** Over S1R's entire admitted domain (`T >= 16`, `t >= 0`), `h <= 3/16 = 0.1875 < 2`, so `g_S1R <= arctan(sqrt(3/32)) = 0.297123 rad < pi/4 = 0.785398 rad`. The single-beat gap is `Delta_g = pi/4 - arctan(sqrt(3/32)) = 0.488276 rad` (`h_needed / h_max = 32/3 = 10.667x`; `r1_init(2, 15, 0) == 0` refused).

### 1.3 Two-thing and `NAND_d` encoding (`E_2`: B2 <-> QVM, S0–S4 audit)

- **2-qubit ordering:** `|A, B>` maps to QASM `q[0] = A, q[1] = B` with `measure q[0] -> c[1]; measure q[1] -> c[0];` so `holon-qasm` key `"ab"` matches `Mx4` basis `|A=a, B=b>`.
- **`NAND_d` ordering:** `StateVecE` index `(w << 1) | b` maps directly to QASM `q[0] = B, q[i + 1] = A_i` with `measure q[k] -> c[k]`.
- **Exact QASM translations of B2 Arm E (`g = pi/4`):**
  - `K(pi/4) = e^{-i pi/4} (S (x) S) CZ`: `s q[0]; s q[1]; h q[1]; cx q[0],q[1]; h q[1];`
  - `U_read(e_3, pi/4) = (I (x) y) K(pi/4) (I (x) y^dag)`: `h q[1]; z q[1]; s q[0]; s q[1]; h q[1]; cx q[0],q[1]; h q[1]; z q[1]; h q[1];`
  - `W(a) = (S^dag (x) I) CX`: `sdg q[0]; cx q[0],q[1];` (zero global phase)
  - `W(c) = (S (x) I) CZ`: `s q[0]; h q[1]; cx q[0],q[1]; h q[1];` (zero global phase)
  - `W(c^-1) = (S^dag (x) I) CZ`: `sdg q[0]; h q[1]; cx q[0],q[1]; h q[1];` (zero global phase)
  - `W(y) = (I (x) S H)(I (x) T) CX (I (x) T^dag) CX (I (x) H S^dag)`: `sdg q[1]; h q[1]; cx q[0],q[1]; tdg q[1]; cx q[0],q[1]; t q[1]; h q[1]; s q[1];` (zero global phase, `2` T-gates)
  - `W(x) = C(e^{-i pi/8} T) = diag(1, 1, e^{-i pi/8}, e^{+i pi/8})`: sits in `Z[e^{i pi/8}][1/2]` (4th Clifford hierarchy), outside `holon-qasm`'s Clifford+T gate set `{X, Z, H, S, Sdg, T, Tdg, CX, CCX}` (`Z[e^{i pi/4}][1/2]`).

## 2. S0–S4 carrier audit and smallest explicit extensions (Kill K-GEN)

| kernel tier (`kernel.wasm`) | carrier & law | realizes B2 generators? |
|---|---|---|
| S0 (`10_walk.wat`, `50_exact.wat`) | 1D `601`-site single-walker real-coin walk `C(a)` | No (`1D` real coin, single walker) |
| S1 (`60_walk3.wat`, `80_exact3.wat`) | 3D `64^3` half-cell single-walker spinor, `F_0` | **Yes for single-step `U(k)`** (`32,768` modes); conserves `k`, single walker |
| S1P (`60_walk3.wat`, `w3_cycle`) | 3D `64^3` single-walker cycled beat `F_0, F_1, F_2` | Fixed-`k` cycled triple; conserves `k`, single walker |
| S1R (`a0_read1r.wat`) | `4,096` momentum modes, 1-qubit Bloch vector `f` | **Yes for reduced CPTP channel of `U_read(n_S1R, g_S1R)`**; bath traced, uncoupled to S1 spinor (`SPEC_S1R.md` §7) |
| S2 (`90_links2.wat`) | `36`-state 4-site SU(2) colour chain, fixed `U = exp(-i W/8)` | No (colour-gauge sector, no `(C^2) (x) (C^2)` S1 spinor encoding or tunable `g`) |
| S3 (`95_nucleus3.wat`) | DECLARED nuclear mass/radius table (`Z = 1..10`) | No (coarse table, no fine law) |
| S4 (`97_atom4.wat`) | `64` classical H atoms, velocity Verlet + H2 curve | No (classical MD) |
| L1 (`b0_loop1.wat`) | Single-frame 1-loop self-energy integrand | No (scalar integral) |

**Smallest explicit extension set required on S0–S4 to realize full B2:**
1. **`E-SHIFT`:** On-site momentum-shift / gauge-kick transition `M(Delta k): psi(x) -> exp(i Delta k . x) psi(x)` on S1's lattice (plus arbitrary spinor initialization and full-lattice sweep beyond `$w3_box` and `t3 <= 13`) to compose single-thing frames `U(k_2) U(k_1)` at distinct modes `k_1 != k_2`.
2. **`E-BATH`:** Retaining the read's bath qubit `B` coherently coupled to S1's spinor on `(C^2) (x) (C^2)` under `U_read(n, g) = exp(-i g (n . s_A) (x) s_{1,B})` (with `R_y(-pi/3)` axis alignment from `n_S1R` to `e_3` and `y_B` conjugation to `K(g)`), or equivalently a 2-walker local contact `K_occ(2 g)` in position space.
3. **`E-COUP`:** Extending S1R's read width from `h_max = 3/16` to `h = 2` (`e = 0`, single-beat `g = pi/4`, closing `Delta_g = 0.488276 rad`), OR replacing single-contact `pi/4` by `m(g_S1R) = round((pi/4) / g_S1R)` repeated coherent contacts under `E-BATH + E-SHIFT` (which already achieves universal BQP gates and `max_f ||W_S(f) - C(f)||_2 <= g_S1R / 2` for every admitted `T`).
