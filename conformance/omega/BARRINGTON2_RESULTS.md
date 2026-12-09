# BARRINGTON-2 results: the walk's spin algebra carries an internal controller and generates a dense subgroup of SU(4)

Stake `conformance/omega/BARRINGTON2_STAKE.md` (FROZEN `ac950742`, committed alone before code, after one blind adversarial review `conformance/omega/BARRINGTON2_REVIEW.md` whose 8 MUST FIX and 5 SHOULD FIX items were applied in one pass).
Kernel tier: Tier B2 hand-written WebAssembly text `engine/kernel/b2/85_barrington2.wat` built to `engine/kernel/b2/b2.wasm` (`15,451` bytes, `0` imports, validated under `--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types`), gated by `engine/kernel/gate_barrington2.mjs`.
Bit-for-bit referee: `engine/crates/holon-closure/src/barrington2_ref.rs` and `engine/crates/holon-closure/examples/barrington2.rs`.
Full output: `conformance/omega/BARRINGTON2_RUN.txt`. Run 2026-12-08.

All eight gates G0 to G7 pass GREEN and all eleven plants P-G0 to P-G7 and P1 to P3 are CONVICTED.

## The finding

**Branches fired: `C1-EXACT` / `C1-S-BAR`, `C2-PERFECT` / `C2-S-ENTANGLING`, `C3-UNIVERSAL` / `C3-S-UNIVERSAL`, `C4-EXACT` / `C4-S-BAR`.**

1. **Controlled frames (`C1-EXACT`, `C1-S-BAR`).** From the 32-grid single-thing spin frames and the record's reversible two-thing read dilation `U_read(e_3, g) = exp(-i g s_{3,A} (x) s_{1,B})` (`PRIOR_ART.md` row C38, conjugated by `y = U(0, 4, 0)` on `B` to `K(g) = exp(-i g s_3 (x) s_3)`), fixed input-independent schedules realize exact zero-global-phase controlled frames `W(f) == C(f)` for `f in {a, x, y, c}` in canonical `Z[zeta][1/2]` at `g = pi/4` (Arm E), and satisfy `max_f ||W_S(f) - C(f)||_2 <= B_1(g) = g / 2` across all six couplings `G_all = {0.01, 0.02, 0.05, 0.1, 0.2, 0.5}` with `m(g) = round((pi/4) / g)` repeated contacts (Arm S).
2. **Entangling power (`C2-PERFECT`, `C2-S-ENTANGLING`).** At `g = pi/4`, `W(a)`, `W(c)`, and `K(pi/4)` sit at Makhlin invariants `(G_1, G_2) = (0, 1)` EXACT (`C_max = 1`, perfect entangler). Across `G_all`, `K(g)` is strictly entangling at every coupling, with `C_max(K(g)) = sin(2 g)` ranging from `0.019999` (`g = 0.01`) to `0.841471` (`g = 0.50`), every value above `tol_Cmax = 1e-6`.
3. **Universality (`C3-UNIVERSAL`, `C3-S-UNIVERSAL`).** On one thing, `w = y x y^-1 x` has exact reduced trace `tr(w) = (2 + sqrt 2) / 2 = 1.707107` with reduced denominator exponent `e = 1` in `Z[zeta][1/2]` (non-algebraic-integer trace, hence infinite order) and `[w, c w c^-1] != I_2` (ruling out 1D closed subgroups `U(1)` and `Pin(2)`), so `<a, y, x>` is dense in `SU(2)`. The eighth-turn `x = U(0, 0, 2)` leaves the Clifford normalizer (`is_clifford_so15 = false`), while replacing `x` by the quarter-turn `U(0, 0, 4)` (Plant P2) collapses `<a, y, x_plant>` to `2O` (order `48`) and two-thing `PSU(4)` closure to the finite Clifford group of exact order `11,520`. Combined with the entangling gate (`W(a)` in Arm E; `K(g)` with exact inverse `K(-g) = a_A K(g) a_A^-1` verified to `1.249e-16` across `G_all` in Arm S), the walk's spin algebra generates a dense subgroup of `SU(4)` by Brylinski and Brylinski (2002) Theorem 4.1.
4. **Static-tape NAND tree (`C4-EXACT`, `C4-S-BAR`).** Replacing every externally chosen `Instr::Pick` of BARRINGTON-1 with `W_{A_i -> B}(c)` or `W_{A_i -> B}(c^-1)` on one static, input-independent gate tape (`93` instructions at depth 2, `381` at depth 3) evaluates `NAND_2` on `16/16` inputs and `NAND_3` on `256/256` inputs with `0` error in exact `Z[zeta^4][1/2]` (Arm E), and meets the derived contact-quantization bar `B_4(g) = (8 g)^2` on all `16/16` inputs across `G_C4 = {0.01, 0.02, 0.05}` (Arm S: worst-case error `5.35e-4`, `7.42e-4`, `5.36e-3`, all well below `0.0064`, `0.0256`, `0.1600`; control register diagonal weight `1.000000000000`).

## Gates (G0 to G7)

| gate | result | measured | bar |
|---|---|---|---|
| **G0** Tier B2 WASM (`b2.wasm`, `15,451` B, `0` imports) vs Rust referee | **GREEN** | `19/19` FNV-1a 64 digests identical (`0` differing bits) | `0` differing bits |
| **G1** unitarity, determinant, purity | **GREEN** | Arm E exact `true`; Arm S `max ||W W^dag - I|| = 4.219e-15`, `max |det - 1| = 8.105e-15`, purity err `8.882e-16` | exact / `1e-12` |
| **G2** `32,768` modes vs `walk3::frame_matrix` and `U_read(m=e_1)` trace vs `Read.read` | **GREEN** | frame err `8.327e-16`; read err `1.608e-16` across `g = pi/4` and `G_all` | `1e-12` |
| **G3** zero checked `i64` overflow | **GREEN** | `0` overflows across Tier B2 WASM and Rust referee | `0` |
| **G4** spatial hop-contact `S_3(-1) K_occ(2g) S_3(1) = e^{-ig} K(g)` (`L = 6`) | **GREEN** | Arm E exact `true`; Arm S err `1.608e-16`, outside weight `0.000e0` | exact / `1e-12` |
| **G5** static tape, superposition linearity, `H^(x 4)` interference | **GREEN** | Arm E exact `true` (`lin` and `H^(x 4)`); Arm S `lin = 0.000e0`, `|1 - F| = 5.862e-14` | exact / `1e-11` |
| **G6** Makhlin gauge invariance (`10` local frame pairs) and `SWAP = (-1, -3)` | **GREEN** | Arm E exact `true`; Arm S max err `2.695e-15`; `SWAP` `(-1, -3)` exact, `C_max = 0.000e0` | exact / `1e-12` |
| **G7** BARRINGTON-1 triple, inverses, `<x, a, c> = 2D_8` | **GREEN** | triple `true`, inverses `true`, `|<x, a, c>| = 32` | exact, order `32` |

## Plants (P-G0 to P-G7, P1 to P3)

| plant | fault injected | measured | status |
|---|---|---|---|
| **P-G0** | 1-bit flip in Tier B2 WASM exported `W(a)` buffer | digest `c153e8bcd38b92b4` vs ref `4b5e95a5652830b5` | **CONVICTED** |
| **P-G1** | Kraus projector `M_0 = |0><0|_A (x) I_B` and bare CPTP `R_{e_3}(0)` on `|++>` | `||M_0 M_0^dag - I|| = 1.0000`, `det = 0.0000`, purity drop `0.5000` | **CONVICTED** |
| **P-G2** | wrong bath axis `m = e_3` and `frame(32, [1,2,3])` `+1` in `c[0]` | `read_err = 1.000000`, `mode_err = 0.125000` | **CONVICTED** |
| **P-G3** | `i64::MAX + 1` and `(1<<32)*(1<<32)` | WASM `RuntimeError` (`add=true, mul=true`); Rust panic (`add=true, mul=true`) | **CONVICTED** |
| **P-G4** | un-recombined hop `S_3(1)` + `K_occ(2g)` without `S_3(-1)` | outside weight `1.000000` | **CONVICTED** |
| **P-G5** | mid-run projective measurement of `w` before `H^(x 4)` | fidelity `F = 0.062500` (`1 - F = 0.937500`) | **CONVICTED** |
| **P-G6** | dropped `det(W)` in Makhlin invariants on `SWAP` | `(G_1, G_2) = (+1, +3)` in both WASM and Rust | **CONVICTED** |
| **P-G7** | `x_plant = U(0, 0, 4)` in G7 | `c = -I_2 != U(0, 0, 24)` | **CONVICTED** |
| **P1** | zero contact `g = 0` | `||W_0(a) - C(a)||_2 = 0.765367` (`2 sin(pi/8)`), `(G_1, G_2) = (1, 3)`, `C_max = 0`, `C4_err = 0.5388` | **CONVICTED** |
| **P2** | quarter-turn `x_plant = U(0, 0, 4)` in C3 | `|SU(2)| = 48` (`2O`), `e(tr(w_p2)) = 0`, `all_cliff = true`, `|PSU(4)| = 11,520` (`C3-CLIFFORD`) | **CONVICTED** |
| **P3** | dropped `U_B(0, 0, 28)` in `W(c)` | `||W_p3(c) - C(c)||_2 = 0.765367` | **CONVICTED** |

## Staked reads (Arm E and Arm S)

### Line C1 — Controlled frames

- **Arm E (`g = pi/4`):** `C1-EXACT` (`W(f) == C(f)` entry-for-entry in canonical `Z[zeta][1/2]` for `f in {a, x, y, c}`, `0` error).
- **Arm S (`G_all`, `m(g) = round((pi/4) / g)`):** `C1-S-BAR`.

| `g` | `m(g)` | `||W_S(a)-C(a)||_2` | `||W_S(c)-C(c)||_2` | `||W_S(y)-C(y)||_2` | `||W_S(x)-C(x)||_2` | `B_1(g) = g/2` |
|---|---|---|---|---|---|---|
| `0.01` | `79` | `0.004602` | `0.004602` | `0.003522` | `0.001796` | `0.005` |
| `0.02` | `39` | `0.005398` | `0.005398` | `0.004132` | `0.002106` | `0.010` |
| `0.05` | `16` | `0.014602` | `0.014602` | `0.011175` | `0.005697` | `0.025` |
| `0.10` | `8` | `0.014602` | `0.014602` | `0.011175` | `0.005697` | `0.050` |
| `0.20` | `4` | `0.014602` | `0.014602` | `0.011175` | `0.005697` | `0.100` |
| `0.50` | `2` | `0.214190` | `0.214190` | `0.162991` | `0.083092` | `0.250` |

### Line C2 — Entangling power

- **Arm E:** `C2-PERFECT` on `W(a)`: `(G_1, G_2) = (0, 1)` EXACT. Reported beside: `W(c)` `(0, 1)` EXACT; `W(y)` `(0.5, 2)` EXACT; `W(x)` `(0.853553, 2.707107) = ((2 + sqrt 2)/4, (4 + sqrt 2)/2)` EXACT.
- **Arm S:** `C2-S-ENTANGLING` on `K(g)` across `G_all` (`W_S(a)` reported beside):

| `g` | `G_1(K(g))` | `G_2(K(g))` | `C_max(K(g))` | `G_1(W_S(a))` | `G_2(W_S(a))` | `C_max(W_S(a))` |
|---|---|---|---|---|---|---|
| `0.01` | `0.999600` | `2.999200` | `0.019999` | `8.470521e-5` | `1.000169` | `0.999958` |
| `0.02` | `0.998401` | `2.996802` | `0.039989` | `1.165561e-4` | `1.000233` | `0.999942` |
| `0.05` | `0.990033` | `2.980067` | `0.099833` | `8.526121e-4` | `1.001705` | `0.999574` |
| `0.10` | `0.960530` | `2.921061` | `0.198669` | `8.526121e-4` | `1.001705` | `0.999574` |
| `0.20` | `0.848353` | `2.696707` | `0.389418` | `8.526121e-4` | `1.001705` | `0.999574` |
| `0.50` | `0.291927` | `1.583853` | `0.841471` | `1.731782e-1` | `1.346356` | `0.909297` |

### Line C3 — Universality

- **Arm E:** `C3-UNIVERSAL`. `tr(w) = 1.707107` with exact reduced denominator exponent `e = 1` in `Z[zeta][1/2]`, `[w, c w c^-1] != I_2`, `is_clifford_so15 = false`, exact inverses gated by G7, `W(a)` entangling (`C2-PERFECT`).
- **Arm S:** `C3-S-UNIVERSAL`. `su2_dense = true`, `K(-g) = a_A K(g) a_A^-1` verified to `1.249e-16 <= tol_short` across all `g in G_all`, `K(g)` strictly entangling (`C2-S-ENTANGLING`).

### Line C4 — Static-tape NAND tree

- **Arm E:** `C4-EXACT`. Depth 2 (`93` ops, `32` amplitudes): `16/16` exact in `Z[zeta^4][1/2]`. Depth 3 (`381` ops, `512` amplitudes): `256/256` exact in `Z[zeta^4][1/2]`.
- **Arm S (`G_C4`):** `C4-S-BAR` (depth-3 reported beside):

| `g` | `m(g)` | `d=2` `max\|P - NAND_2\|` | `B_4(g) = (8 g)^2` | `min <w\|rho_ctrl\|w>` | `d=3` `max\|P - NAND_3\|` (reported beside) |
|---|---|---|---|---|---|
| `0.01` | `79` | `5.351803e-4` | `0.0064` | `1.000000000000` | `9.051658e-4` |
| `0.02` | `39` | `7.416304e-4` | `0.0256` | `1.000000000000` | `1.279117e-3` |
| `0.05` | `16` | `5.361632e-3` | `0.1600` | `1.000000000000` | `8.989295e-3` |

## What this places in complexity, and what remains outside

- **Complexity class:** Together with pairwise contacts on a connected interaction graph over `n` things, a uniform polynomial-time classical generator for the static gate tape, computational-basis preparation, and Pauli readout, `C2 + C3` place the walk's spin algebra plus reversible read dilation in **BQP** via Brylinski and Brylinski (2002) Theorem 4.1 and the Solovay–Kitaev theorem (Kitaev 1997; Dawson and Nielsen 2006). Line C4 executes BARRINGTON-1's NC1 NAND trees on a static tape with no classical branching during evolution. **This result does not place the walk in NP or bear on P against NP.**
- **What remains outside (owed to BARRINGTON-3):** the fixed time-dependent gate clock, selective pairwise routing on the lattice, reconciling localized spatial contact with momentum-space frames, and state preparation/readout.
- **Derivation owed:** the physical two-walker coupling angle `g` (either from the first-frame read keep `e = cos(2 g)` or a two-walker lattice gauge scattering calculation extending `LORENTZ1–3C`).

## Credit and prior art

Convergent finding with Childs (2009), Childs, Gosset and Webb (2013), Lloyd (1995), and Brylinski and Brylinski (2002) on two-qubit entangling universality; Barrington (1989) and Ablayev, Moore and Pollett (2002) on single-qubit NC1 branching programs (`PRIOR_ART.md` row C13); Makhlin (2002) and Kraus and Cirac (2001) on two-qubit local invariants and `C_max`; Kitaev (1997) and Dawson and Nielsen (2006) on Solovay–Kitaev; Gottesman (1998) on Clifford simulability; Bernstein and Vazirani (1997) on BQP; Giles and Selinger (2013) (`PRIOR_ART.md` row C29) on exact cyclotomic ring arithmetic; Cedzich, Joye, Werner and Werner (2025) and Fillion-Gourdeau, MacLean and Laflamme (2017) (`PRIOR_ART.md` rows C1, C2) on the palindromic walk; Nielsen and Chuang (2000), Kraus (1983), and Stinespring (1955) (`PRIOR_ART.md` rows C37, C38) on the read and its reversible dilation.
