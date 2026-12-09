# BARRINGTON-4 on kernel tier B4: lines R1 to R6 re-read on the instrument of record

**Amendment:** `BARRINGTON4_AMEND1.md` (`f9500a7b`). **Stake:** `BARRINGTON4_STAKE.md` (FROZEN `2b3c24d3`). **Referee
record:** `BARRINGTON4_RESULTS.md` (`e5547b14`), not rewritten. **Raw run:** `BARRINGTON4_KERNEL_RUN.txt`.
This is a re-read: every number below was already known on the referee.

## The finding

Tier B4, hand-written WebAssembly with 0 imports (`engine/kernel/b4/`, 32,166 bytes), carries every gate, plant and line
of BARRINGTON-4 and matches its referee bit for bit: **19 of 19 records EXACT** against the twin in kernel mode, and the
same branch fires on all six lines (**R1 to R6 TIER-SAME**). Seventeen of the 19 records are bit for bit with the
referee itself (`barrington4_ref`, unedited). The other two, R2 and R5, differ from the referee only through the
kernel's own sine and cosine, in one field each, by `7.0e-18` and `9.4e-17`, and their branches are unchanged.

## The three parties and how they meet

- **R**, the referee: `holon_closure::barrington4_ref`, as it stands at `13bad2a8`.
- **T**, the twin: `holon_kernel_ref::barrington4k`. R's six transcendental-bearing functions (gate C2, gate C3, lines R2
  to R5) written a second time, operation for operation, with `sin`, `cos`, `atan`, `acos` routed through
  `bk_trig::Trig`. Everything else is R's own code.
- **K**, the tier: `engine/kernel/b4/00_trig.wat` (the shared kernel trig: L1's `sincos`, S0's `atan`, SPEC_L2's
  `atan2` for `acos`), `81_b4_exact.wat` (Tier B2's exact `Cyc<N>`, `Mx2`, `frame32`, `Mx4` and Makhlin code, copied),
  `82_b4_f64.wat` (R's `C64`, `Mat2`, `Mat4`, Jacobi eigensolver with the `total_cmp` sort, Aaronson gadget, read
  channel), `87_barrington4.wat` (records, group closure and derived series, Walk3, every gate and line). Gate:
  `engine/kernel/gate_barrington4.mjs`. Pins: `engine/crates/holon-kernel-ref/examples/pinb4.rs`.

Records follow the amendment's rule. Where the amendment names no form, the twin and the tier use one and the same: a
fixed-size array or a tuple is its elements in order, with no length word (C1's `eigs`, C4's `v1_out` and `v2_out`, C0's
validity triples, R6's six amplitudes).

## Gates of the amendment

| gate | verdict | number | plant | verdict |
|---|---|---|---|---|
| K0, the tier is a tier | GREEN | 0 imports, validated in the core regime | P-K0: one `env.cos` import added | CONVICTED (1 import) |
| K1, the twin is the referee | GREEN | 19 of 19 records equal, platform mode against R | P-K1: bit 0 of R2's first word flipped | CONVICTED |
| K2, the kernel's transcendentals | GREEN | 143 arguments (70 sin, 70 cos, 1 atan, 2 acos); worst sin/cos `1.11e-16` (bar `4e-16`); worst atan/acos `1 ulp` (bar `4 ulp`); 0 sin/cos arguments with `\|x\| > 20` | P-K2: one cosine in `[0.5, 1)` moved by 8 ulp | CONVICTED (`8.88e-16 > 4e-16`) |
| K3, the tier is the twin | GREEN | 19 of 19 records equal, kernel mode | P-K3a: bit 0 of byte 8 of the R6 cells flipped | CONVICTED (R6 `90e03e5dde1b8685` against `42cfc95cb8e139ac`) |
| | | | P-K3b: checked `i64` add and multiply | CONVICTED (both trap) |

## The stake's gates and plants, computed by the tier

| gate | on the tier | tier's numbers | plant | on the tier | tier's numbers |
|---|---|---|---|---|---|
| C0 | GREEN | `\|Q_8\| = 8`, `\|2O\| = 48`, both groups unitary, closed under products and inverses | P-C0 | CONVICTED | `2O` with `x` added exceeds 60 (None) |
| C1 | GREEN | `tr_err = tp_err = herm_err = 0`, eigenvalues `0, 3.1e-17, 0.0857143, 0.914286` | P-C1 | CONVICTED | `min_eig = -0.125` |
| C2 | GREEN | `z_err = 0`, `y_err = 2.22e-16`, `pz_err = 1.11e-16`, `P_post = (0, 0.5)` | P-C2a / P-C2b | CONVICTED / CONVICTED | `z_err = 0.257143` / `P_post = (0.984615, 0.984615)` |
| C3 | GREEN | `u_err = det_err = 6.66e-16`, `tr_err = 4.44e-16` | P-C3 | CONVICTED | `tr_err = 1.630986` |
| C4 | GREEN | `J_3^2 = 3 J_3`, `tr = 3`, `J_3 v_1 = J_3 v_2 = 0`, multiplicity 2 | P-C4 | CONVICTED | `tr = 9`, `v_1 -> (3, -3, 0)`, `v_2 -> (3, 3, -6)` |
| C5 | GREEN | `norm_err = 0`, reach 8 half-cells | P-C5 | CONVICTED | reach 0 |

K-GATE: PASSED (K0 to K3 GREEN, P-K0 to P-K3b CONVICTED, C0 to C5 GREEN, P-C0 to P-C5 CONVICTED, all on the tier).

## One branch per line

| line | stake branch from the tier's record | recorded on R | amendment branch |
|---|---|---|---|
| R1 | `R1-NC1-AND-ACC0` | `R1-NC1-AND-ACC0` | **R1-TIER-SAME** |
| R2 | `R2-BQP-EXACT` | `R2-BQP-EXACT` | **R2-TIER-SAME** |
| R3 | `R3-MEASUREMENT-ONLY-BQP` | `R3-MEASUREMENT-ONLY-BQP` | **R3-TIER-SAME** |
| R4 | `R4-BQP-CONSTANT-CUTS` | `R4-BQP-CONSTANT-CUTS` | **R4-TIER-SAME** |
| R5 | `R5-RANK1-TC0-THIRDS-ENCODED-BQP` | `R5-RANK1-TC0-THIRDS-ENCODED-BQP` | **R5-TIER-SAME** |
| R6 | `R6-LIGHTCONE-POLY-BOUND` | `R6-LIGHTCONE-POLY-BOUND` | **R6-TIER-SAME** |

No line fired `TIER-OTHER-BRANCH` or `TIER-DIFF`.

The tier's own numbers for the lines:
- **R1:** derived series `[8, 2, 1]` (`Q_8`) and `[48, 24, 8, 2, 1]` (`2O`); `tr U(4,4,4)` has `e = 1` and the 8-grid with
  it exceeds 60 elements; `tr w` has `e = 1` and `[w, c w c^-1] != I`.
- **R2:** Choi eigenvalue error `3.33e-16`, least eigenvalue `-2.78e-17`, Stinespring difference `8.44e-17`, trace
  distance contracts on 16 of 16 pairs (16 strictly), largest violation `0`.
- **R3:** `Z` readout `1.11e-16`, `Y` readout `2.22e-16`; gadget `P_post = 0` and `0.5`, `P_Born = 1/64, 1/1024, 1/16384`
  (`n = 4, 6, 8`), each equal to `2^-(2n-2)` in every bit.
- **R4:** conjugacy `6.47e-16`, trace `5.55e-16`, `F_6` and `F_7` `3.51e-16`.
- **R5:** `J_3` exact, `U(1)^3` commutator `0`, `Z_3` order error `1.46e-15`, multiplicity 2, `Q_tot` commutators `0`,
  `tr w_L` with `e = 1`, `[w_L, c w_L c^-1] != I`, Makhlin `(G_1, G_2) = (0, 1)` in `Cyc<8>`.
- **R6:** `norm_err = 0`, reach 8 half-cells, amplitudes `0, 7/32, 0, 9/128, 0, 0` at `d = 1 .. 6`; cells digest
  `ad36848a5725de37`.

## Digests

| record | R (referee) | T, platform | T, kernel | K (tier) |
|---|---|---|---|---|
| C0 | `611e5fc5099ceffc` | `611e5fc5099ceffc` | `611e5fc5099ceffc` | `611e5fc5099ceffc` |
| C1 | `621d02602fb7ecde` | `621d02602fb7ecde` | `621d02602fb7ecde` | `621d02602fb7ecde` |
| C2 | `f6e41f6376862718` | `f6e41f6376862718` | `f6e41f6376862718` | `f6e41f6376862718` |
| C3 | `72ee33a93783d080` | `72ee33a93783d080` | `72ee33a93783d080` | `72ee33a93783d080` |
| C4 | `634d0980e94dc804` | `634d0980e94dc804` | `634d0980e94dc804` | `634d0980e94dc804` |
| C5 | `5300cee39a4c89ac` | `5300cee39a4c89ac` | `5300cee39a4c89ac` | `5300cee39a4c89ac` |
| P-C0 | `1449153225a9a0a4` | `1449153225a9a0a4` | `1449153225a9a0a4` | `1449153225a9a0a4` |
| P-C1 | `212b8be71ce9036c` | `212b8be71ce9036c` | `212b8be71ce9036c` | `212b8be71ce9036c` |
| P-C2a | `493907c316a9c3d0` | `493907c316a9c3d0` | `493907c316a9c3d0` | `493907c316a9c3d0` |
| P-C2b | `cd9a5a9caa6d69b9` | `cd9a5a9caa6d69b9` | `cd9a5a9caa6d69b9` | `cd9a5a9caa6d69b9` |
| P-C3 | `ba60b173f85801af` | `ba60b173f85801af` | `ba60b173f85801af` | `ba60b173f85801af` |
| P-C4 | `a10178c001325b7b` | `a10178c001325b7b` | `a10178c001325b7b` | `a10178c001325b7b` |
| P-C5 | `81d23fd7003c2305` | `81d23fd7003c2305` | `81d23fd7003c2305` | `81d23fd7003c2305` |
| R1 | `55fbcaf465784778` | `55fbcaf465784778` | `55fbcaf465784778` | `55fbcaf465784778` |
| R2 | `8f2714226bb6cc83` | `8f2714226bb6cc83` | `64b37108bec1d400` | `64b37108bec1d400` |
| R3 | `de9dc003d4955fd2` | `de9dc003d4955fd2` | `de9dc003d4955fd2` | `de9dc003d4955fd2` |
| R4 | `8897e8d8c7ad262f` | `8897e8d8c7ad262f` | `8897e8d8c7ad262f` | `8897e8d8c7ad262f` |
| R5 | `71b699ec3cb862f5` | `71b699ec3cb862f5` | `9f411a47ba19b4b5` | `9f411a47ba19b4b5` |
| R6 | `42cfc95cb8e139ac` | `42cfc95cb8e139ac` | `42cfc95cb8e139ac` | `42cfc95cb8e139ac` |

C2, C3, P-C2a, P-C2b, P-C3, R3 and R4 call the kernel's transcendentals and still equal R in every bit: the kernel values
that differ from the platform's (K2: at most `1.11e-16` for sine and cosine, `1 ulp` for `atan` and `acos`) leave no bit
changed in those records' fields.

## Kernel mode against platform mode

Two `f64` fields of the 19 records move, and nothing else:

| record | field | platform (= R) | kernel (= tier) | kernel minus platform |
|---|---|---|---|---|
| R2 | `stinespring_max_err` | `9.141618e-17` | `8.441529e-17` | `-7.0e-18` |
| R5 | `z3_order_3_err` | `1.554312e-15` | `1.460270e-15` | `-9.4e-17` |

Both stay four orders of magnitude inside the stake's `tol_short = 1e-12`.

## Prior art

No new claim. The placements are the stake's, credited there (Barrington 1989; Barrington and Thérien 1988; Aharonov,
Kitaev and Nisan 1998; Aaronson 2005; Bacon, Kempe, Lidar and Whaley 2000; Bravyi, Gosset and König 2018). This record adds
the instrument: the same reads on a kernel tier, bit for bit.
