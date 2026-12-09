# B2-BRIDGE results: S1 realizes single-thing `U(k)` exactly, S1R derives `g_S1R = arctan(sqrt(h/2))` with a `0.488276` rad gap to `pi/4`, S0–S4 names `{E-SHIFT, E-BATH, E-COUP}`, and B2 matches the QVM across all 136 distributions

Stake `conformance/omega/B2_BRIDGE_STAKE.md` (FROZEN `33794853`, committed alone after one blind adversarial review `B2_BRIDGE_REVIEW.md` `c78f92d4` whose 6 MUST FIX and 7 SHOULD FIX items were applied in one pass). Disclosed pre-read amendment `conformance/omega/B2_BRIDGE_AMEND1.md` (`3ed7c9e0`, committed alone after `K-GATE` aborted prior to any staked read, replacing three inert sub-circuits in Plant P-B4; no gate bar, tolerance, or branch condition changed).
Correspondence document: `conformance/omega/B2_BRIDGE_CORRESPONDENCE.md`.
Unmodified certified kernel binary: `engine/kernel/kernel.wasm` (`119,108` B, `0` imports, `497` pages, `sha256: fcb2b1bea4f9c5ec62f1828787604614dd465051476a621f44d725c1ce3aace0`, baseline `origin/main` `efc1c46a` merged at `d1e26d4d`).
Unmodified isolated Tier B2 binary: `engine/kernel/b2/b2.wasm` (`15,451` B, `0` imports, `sha256: 53d4cd263c5bb97846b4bdca9cc344bc3f955a67502072425082b25b3f4956b1`, isolated outside `engine/kernel/src/`).
Host harness: `engine/kernel/gate_b2_bridge.mjs`. Rust referee & QVM driver: `engine/crates/holon-closure/src/b2_bridge_ref.rs` (zero runtime dependencies) and `engine/crates/holon-closure/examples/b2_bridge.rs` (QVM `holon-qasm` and `holon::stabrank`).
Full run log: `conformance/omega/B2_BRIDGE_RUN.txt`. Run 2026-12-08.

All seven gates B0 to B6 pass GREEN and all ten plants P-B0 to P-B6 and PL1 to PL3 are CONVICTED (a hit under Amendment 1).

## The finding

**Branches fired: `L1-THREEWAY-EXACT`, `L2-DERIVED-AND-GAP`, `L3-EXTENSION-NAMED-AND-QVM-MATCH`.**

1. **Single-thing frames `U(k)` (`L1-THREEWAY-EXACT`).** Under Fourier encoding `E_1`, the certified S1 kernel (`60_walk3.wat` and `80_exact3.wat` in unmodified `kernel.wasm`) natively realizes every single-thing 32-grid frame `U(k)`. The exact integer impulse response (`x3_init(); x3_step()`, divided by `16` in `Cyc<32>`) equals `frame::<32>(32, m)|0>` on **`32,768/32,768` modes EXACT (`0` differing coefficients)**. Across all `28` `(G_1, probe)` pairs (`G_1 = {a, x, xi, y, c, h_w, u4}` x `{|0>, |1>, |+>, |+i>}`), direct Fourier extraction from `kernel.wasm` S1 matches isolated B2 (`b2.wasm` / `barrington2_ref`) to `8.882e-16` and the QVM (`holon-qasm`) to `2.220e-16` (`<= tol_short = 1e-12`), with `0` ring mismatch on `Magic` `Affine::amplitude` in `Z[e^{i pi/4}]` and `7/7` exact stabilizer/magic classifications in `holon::stabrank` (`5/5` stabilizer, `2/2` magic `x, xi`). Because S1 conserves momentum `k`, sequential multi-mode composition `U(k_2) U(k_1)` (`k_2 != k_1`) names Extension **`E-SHIFT`**.
2. **Derived coupling `g_S1R` from S1R and single-beat gap (`L2-DERIVED-AND-GAP`, Kill K-COUP).** Equating S1R's Cayley read keep `e(T, t) = (1 - h/2) / (1 + h/2)` (`a0_read1r.wat` in unmodified `kernel.wasm`) to `cos(2 g)` derives `g_S1R(T, t) = arctan(sqrt(h / 2))` with zero assumption. Across `T in {16, 128, 512, 4096}` at beat `t = 0`, `kernel.wasm`'s `FLAV1R` matches the Rust S1R referee bit for bit (`8/8` FNV-1a 64 digests, `0` differing bits), recovers `g_S1R(T, 0)` within `<= 9.158e-14` (`<= tol_coup = 1e-11`), and matches `Tr_B[U_read(n_S1R, g_S1R(T)) (rho (x) |0><0|_B) U_read^dag]` across all `4,096` modes per `T` to `<= 9.960e-15` (`<= tol_short`). Over S1R's entire admitted domain (`T in {16..4096}`), the maximum single-beat coupling is `g_max = g_S1R(16, 0) = 0.297123 rad < pi/4`, naming the exact single-beat gap **`Delta_g = 0.488276 rad`** (`h_max = 3/16` vs `h_pi4 = 2.0`; `r1_init(2, 15, 0) == 0` verified refused). Under Extension `E-BATH`, every derived coupling `g_S1R(T)` is strictly entangling (`C_max = 0.559883, 0.213999, 0.107937, 0.038259 >> 1e-6`) and meets `max_{f in {a,x,y,c}} ||W_S(f) - C(f)||_2 <= g_S1R(T) / 2` across all four horizons.
3. **Two-thing generators, S0–S4 extension audit, and B2-vs-QVM match (`L3-EXTENSION-NAMED-AND-QVM-MATCH`, Kill K-GEN).** Auditing all `101` exports and every tier of unmodified `kernel.wasm` (S0, S1, S1P, S1R, S2, S3, S4, L1) confirms that no S0–S4 tier carries a two-spinor tensor space `(C^2) (x) (C^2)` coupling two S1 spinors; Kill K-GEN names the smallest explicit extension set **`{E-SHIFT, E-BATH, E-COUP}`**. Between isolated B2 (`b2.wasm` / `barrington2_ref`) and the independent QVM (`holon-qasm` + `holon::stabrank`):
   - All `6` Clifford+T two-thing generators `{K(pi/4), U_read(e_3, pi/4), W(a), W(c), W(c^-1), W(y)}` agree across all `108` `(generator, input, Z/X/Y basis)` distributions to `3.331e-16` (`W(y)|+0>` exact `0` ring mismatch via `Affine::amplitude`);
   - `holon::stabrank` matches `7/7` (`6/6` stabilizer including entangled `U_read(e_3, pi/4)|+0>`, `1/1` non-stabilizer `W(y)|+0>`);
   - `holon_qasm::parse` refuses `crz(pi/4)` and `u1(pi/8)`, recording `W(x)`'s `Z[e^{i pi/8}][1/2]` ring boundary outside `holon-qasm`'s Clifford+T gate set;
   - Static-tape `NAND_1` (`21` ops, `4` T-gates, `n = 3`) matches across B2, QVM `Magic` (`exact_cyc = true`), and QVM `Statevector` to `2.887e-15`;
   - Static-tape `NAND_2` (`93` ops, `n = 5`, `16/16` basis inputs + `|+>^(x 4)|0>` + post-`H^(x 4)` interference) matches across B2 and QVM `Statevector` to `1.354e-14` (`<= tol_nand2 = 1e-11`).

## Gates (B0 to B6)

| gate | result | measured | bar |
|---|---|---|---|
| **B0** baseline 25/25 SHA-256, B2 isolation, S1/S1R/S1P/S2/S3/S4/L1 gates | **GREEN** | `25/25` exact hashes; `85_barrington2.wat` absent from `src/`; all baseline gates green | exact |
| **B1** `kernel.wasm` S1 (`60_walk3`, `80_exact3`) vs `Walk3` | **GREEN** | `col0=dd1a5c1010944ea5`, `col1=5a2b7a812f5b86a5`, `i32=174a7983d35ea906`; `CELLS3 * 16 == XC3` exact | `0` diff bits |
| **B2** `kernel.wasm` S1R (`a0_read1r`) vs Rust S1R referee | **GREEN** | `8/8` `FLAV1R` FNV-1a 64 digests identical (`T=16,128,512,4096`); `r1_init(2,15,0)==0` | `0` diff bits |
| **B3** isolated `b2.wasm` vs `barrington2_ref` | **GREEN** | `19/19` FNV-1a 64 digests identical (`0` imports) | `0` diff bits |
| **B4** QVM (`holon-qasm` + `holon::stabrank`) self-consistency | **GREEN** | `cliff=6.661e-16`, `magic=2.887e-15`, `exact_cyc=true`, `stab=true` | `<= 1e-12` / exact |
| **B5** Fourier sign & exact `Cyc<32>` unitarity on `G_1` | **GREEN** | `unitary=true`, `id_err=0.000e0`, `a_err=1.531e-17` | exact / `<= 1e-12` |
| **B6** S1R axis alignment & Kraus dilation sanity (`T=16`) | **GREEN** | `norm=1.110e-16`, `rot=1.110e-16`, `kraus=1.110e-16` | `<= 1e-15` / `1e-12` |

## Plants (P-B0 to P-B6, PL1 to PL3)

| plant | fault injected | measured | status |
|---|---|---|---|
| **P-B0** | 1-bit flip in in-memory copy of `kernel.wasm` | SHA-256 mismatch | **CONVICTED** |
| **P-B1** | 1-LSB flip in S1 `CELLS3[32, 32, 34].u_re` | digest mismatch | **CONVICTED** |
| **P-B2** | wrong read placement `place = 0` at `T = 16` | `FLAV1R` digest differs from `place = 15` | **CONVICTED** |
| **P-B3** | 1-bit flip in `b2.wasm` exported `W(a)` buffer | digest mismatch (`P-G0`) | **CONVICTED** |
| **P-B4** | 5 active QVM faults (Amendment 1 `3ed7c9e0`) | `CxP=0.5000`, `SP=1.0000`, `MSC=0.3536`, `MG=0.6036`, `stab_rej=true` | **CONVICTED** |
| **P-B5** | reversed Fourier sign `+i` on `x = U(0, 0, 2)` | `rev_x_err = 0.765367` (`2 sin(pi/8)`) | **CONVICTED** |
| **P-B6** | unrotated axis `n = e_3` in B6 Kraus check | `e3_err = 0.148461` | **CONVICTED** |
| **PL1** | `s q[0]` for `x = e^{-i pi/8} T` on L1 | Bloch err `0.765367`, `stab_flip = true` (`L1-MISMATCH`) | **CONVICTED** |
| **PL2** | `g = 0` in `U_read` on L2 (`T = 16`) | `chan_err = 0.171428`, `C_max = 0.000e0` (`L2-MISMATCH`) | **CONVICTED** |
| **PL3** | dropped `s q[0]` on QVM `W(c)` (bare `CZ`) | `|+0>_X` max err `0.2500`, `|++>_Y` max err `0.2500` (`L3-QVM-MISMATCH`) | **CONVICTED** |

## Line L2 derived coupling table (unmodified `kernel.wasm` S1R)

| `T` | `e_meas` | `g_S1R_meas` (rad) | `g_S1R_th` (rad) | `|dg|` | `chan_err` (4,096 modes) | `m(g)` | `C_max(K(g))` | `max_f ||W_S(f)-C(f)||_2` | `B_1(g)=g/2` |
|---|---|---|---|---|---|---|---|---|---|
| `16` | `0.82857143` | `0.29712252` | `0.29712252` | `8.771e-15` | `9.960e-15` | `3` | `0.559883` | `0.105920` | `0.148561` |
| `128` | `0.97683398` | `0.10783326` | `0.10783326` | `1.053e-14` | `1.449e-15` | `7` | `0.213999` | `0.030564` | `0.053917` |
| `512` | `0.99415774` | `0.05407382` | `0.05407382` | `2.758e-14` | `4.879e-16` | `15` | `0.107937` | `0.025708` | `0.027037` |
| `4096` | `0.99926785` | `0.01913430` | `0.01913430` | `9.158e-14` | `1.431e-16` | `41` | `0.038259` | `0.000892` | `0.009567` |

## What this places in complexity, and next step

B2-BRIDGE establishes the exact algebraic correspondence and explicit extension boundary (`{E-SHIFT, E-BATH, E-COUP}` and `Delta_g = 0.488276 rad`) between the certified S0–S4 kernel, isolated Tier B2, and the QVM. It sits inside **BQP** (and **P** for the Clifford / single-walker sub-regimes) and does not bear on P against NP. Next in the BARRINGTON line per the lead's order: build, gate, plant, and read **BARRINGTON-3** (`conformance/omega/BARRINGTON3_STAKE.md`, FROZEN `b890ec69`), then the complexity placement and P against NP campaigns.
