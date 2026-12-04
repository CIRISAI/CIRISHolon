# LORENTZ-1Q: results

Stake: `LORENTZ1Q_STAKE.md` with Amendments 1 to 4. Records: `lorentz1q_runs/`. Read 2026-12-03 at the
first setting (S1), as Amendment 4 fixes, with the second setting on the clean phase (S2p), the uniform
grid (G) and the grid on the clean phase (V) as the three checks.

## The finding

**With the photon held to its own cell zone, the single frame's electron has a speed shift that does
not move with the regulator: `0.069731`, `0.088535`, `0.071173` on the three axes, mean
`D_C = 0.076480`. With the photon summed over the periodic zone the shift on the two half-cell axes
runs as a logarithm, with slope `6.33265e-3` and `6.33263e-3` per `ln mu`, which is `1 / (16 pi^2) =
6.33257e-3` to one part in `10^5`; the whole-cell axis does not run and reads `0.108552`.**

| arm | axis 0 | axis 1 | axis 2 | outcome |
|---|---|---|---|---|
| C, centred cut | `0.069730509` | `0.088535128` | `0.071173038` | **Q3**, `D_C = 0.0764796 > N = 2.84e-3` |
| P, periodic | runs, `L = 6.332646e-3` | runs, `L = 6.332633e-3` | `0.108552195` | **QR** on axes 0 and 1 |

Across the arms: **QC, the cut matters.**

The numbers are `x_j(Wb)`, the window `k = 6 .. 9`. On arm C the two windows agree to `2.8e-8`, `3.8e-9`
and `7.6e-9`, and the fitted logarithm is `1.8e-7`, `7.8e-8`, `1.6e-7`, below the `1e-4` that QR needs.
On arm P's running axes `L(Wa) = 6.332871e-3, 6.332822e-3` and `L(Wb) = 6.332646e-3, 6.332633e-3`, ratio
`1.0000`, kind log-like. `N = 2.84e-3` on every axis that reads a number; it is the stake's logarithm
term (the largest logarithm the window cannot exclude). The window term is at most `8.3e-8` and the
settings term at most `3.0e-7`.

`D_C` against the record: LORENTZ1's `D_1 = 0.0775832` differs by `1.10e-3`, inside `N`, and stands by
the stake's rule; the refit `0.0764988` of `LORENTZ1P_RESULTS.md` differs by `1.9e-5`. The spread of arm
C's three axes is `0.018805`.

`LORENTZ1R_RESULTS.md` gives the law behind arm P: each image of the photon shifted on a half-cell
axis adds `2 / (16 pi^2)` to that axis's logarithm, the periodic zone weights the shifted and unshifted
images equally, and the mean is `1 / (16 pi^2)` on axes 0 and 1 and zero on axis 2. LORENTZ-1R was
written after this run's first-setting pieces had been looked at and it staked nothing on them; the
agreement of the slope to `7e-8` is reported here, not claimed as a stake met.

## The table

`delta_f,j(mu_k) = A - B_j` at S1.

Arm C:

| `k` | `mu` | `A` | axis 0 | axis 1 | axis 2 |
|---|---|---|---|---|---|
| 0 | 0.2 | 0.158555407 | 0.063236070 | 0.080644041 | 0.062983558 |
| 1 | 0.1 | 0.163978857 | 0.066064347 | 0.084286513 | 0.066591811 |
| 2 | 0.05 | 0.170792046 | 0.067752486 | 0.086306796 | 0.068726398 |
| 3 | 0.025 | 0.178461745 | 0.068689947 | 0.087382444 | 0.069896771 |
| 4 | 0.0125 | 0.186627175 | 0.069190801 | 0.087943282 | 0.070515443 |
| 5 | 0.00625 | 0.195070921 | 0.069452796 | 0.088232486 | 0.070836445 |
| 6 | 0.003125 | 0.203668258 | 0.069588250 | 0.088380727 | 0.071001371 |
| 7 | 0.0015625 | 0.212349422 | 0.069657824 | 0.088456462 | 0.071085662 |
| 8 | 0.00078125 | 0.221075967 | 0.069693431 | 0.088495081 | 0.071128616 |
| 9 | 0.000390625 | 0.229826929 | 0.069711612 | 0.088514751 | 0.071150470 |

Arm P:

| `k` | `mu` | `A` | axis 0 | axis 1 | axis 2 |
|---|---|---|---|---|---|
| 0 | 0.2 | 0.147518647 | 0.076166353 | 0.091315603 | 0.097589601 |
| 1 | 0.1 | 0.149570958 | 0.076031010 | 0.091710664 | 0.102784646 |
| 2 | 0.05 | 0.152599821 | 0.073920534 | 0.089826737 | 0.105578315 |
| 3 | 0.025 | 0.156233624 | 0.070719440 | 0.086728809 | 0.107035436 |
| 4 | 0.0125 | 0.160212766 | 0.066940367 | 0.082998836 | 0.107783170 |
| 5 | 0.00625 | 0.164382091 | 0.062861831 | 0.078944262 | 0.108163537 |
| 6 | 0.003125 | 0.168654295 | 0.058630039 | 0.074724315 | 0.108356113 |
| 7 | 0.0015625 | 0.172981597 | 0.054320346 | 0.070420513 | 0.108453364 |
| 8 | 0.00078125 | 0.177338218 | 0.049971198 | 0.066074304 | 0.108502406 |
| 9 | 0.000390625 | 0.181710371 | 0.045602110 | 0.061706684 | 0.108527120 |

## Gates

| gate | result |
|---|---|
| QG0, the path against the record, `k = 0 .. 3` | PASS, 32 of 32, worst `6.0e-7` (bar `1e-6`) |
| QG0b, the integrator against exact integrals, `k = 0 .. 9`, both settings | PASS, 40 of 40, worst `1.05e-9` |
| QG0b's addition, the test functions at `B_j`'s tolerance, `k = 5 .. 9` | PASS, 10 of 10, worst `1.8e-12` (bars `3.1e-10` to `5e-9`) |
| QG1, S1 against S2p, 40 pieces | PASS, worst `1.8e-9` (`A`, arm P, `k = 8`) |
| QG1b, G resolved and against S1 | PASS: 40 of 40 resolved (35 at depth 3, 5 at depth 4), worst `4.8e-8` |
| QG1c, V against G | PASS, worst `6.9e-10` (`A`, arm C, `k = 9`) |
| the lane's test functions at the staked `m` | PASS, 12 of 12, worst `1.1e-11` |
| the lane's eight points near `(pi, pi, pi)` against the referee, product phase | PASS, `8e-16` (bar `3e-11`) |
| QG3, QG4 | carried from LORENTZ-1P |

No S2p piece met its limit: the longest took `967` s of the `1800` allowed (`B_0`, arm P, `k = 9`), and the
forty together `4071` s.

At `k = 9`, the three checks against S1, piece by piece:

| piece | S2p - S1 | G - S1 | V - S1 |
|---|---|---|---|
| `A`, C | `8.6e-10` | `1.7e-10` | `8.6e-10` |
| `B_0`, C | `9.4e-11` | `3.2e-9` | `3.1e-9` |
| `B_1`, C | `5.9e-11` | `3.1e-9` | `3.2e-9` |
| `B_2`, C | `2.6e-11` | `3.1e-9` | `3.2e-9` |
| `A`, P | `8.7e-10` | `1.8e-10` | `8.7e-10` |
| `B_0`, P | `1.2e-10` | `3.1e-9` | `3.1e-9` |
| `B_1`, P | `2.3e-10` | `3.3e-9` | `3.4e-9` |
| `B_2`, P | `1.0e-10` | `6.1e-9` | `6.1e-9` |

The phase's rounding noise moves a piece by at most `8.7e-10` at the smallest regulator (the first
measurement, at `mu = 0.0022`, was `1e-10`); the grid's own distance from the adaptive sum is `3e-9` to
`6e-9`. Both are three orders below the `1e-6` bars.

## Plants and the control

| plant | result |
|---|---|
| QP1, LORENTZ1's stored `A(0.025)` in QG0 | convicts, `2.031e-4` against `1e-6` |
| QP2, a planted logarithm, both signs | returns QR, log-like, as staked |
| QP3, a planted power | returns QR, power, as staked |
| QP4, an error in each slab | convicts at `2e-7 ln(1/m)`, does not at `1e-7 ln(1/m)` |
| QP5, `B_0` of arm C at `k = 9` from a coarser depth | constructible at depth 1 (`1.816e-6` from S1); convicts QG1b. Depths 2, 3, 4 differ by `3.0e-7`, `1.2e-8`, `3.2e-9` |
| control, the tool's clean curve | a number within `1e-6` of `0.08`, logarithm term `2.84e-3` |

## What the run cost, said once

The run was started once before gate LG4 of the kernel tier was green, against Amendment 3; it was
stopped, its outputs are in `lorentz1q_runs/set_aside/` and none is used. The frozen second setting did
not finish on `B_j`: the photon's phase, taken from `1 - q` as a sum of `sin^2` terms, is quantised at
`1.1e-16` near `(pi, pi, pi)` and the integrand has levels about `1e-6` apart. Amendment 4 replaced the
second setting by the three checks above, was written after the first-setting pieces had been seen, and
says so. `SPEC_L1_AMEND1.md` (branch `kernel/l1-phase`) stakes the kernel's change to the product form.

## What it decides

The single frame's one-loop electron is slower than light by `D_C = 0.0765` with the photon on its cell
zone, and that number is regulator-free to this run's reach. Summing the photon over the periodic zone
is not an equivalent choice: it makes the shift run. So the reading of the photon is part of the
model, and the readings that survive are the ones `LORENTZ1R_RESULTS.md` lists, those that give the
shifted images no weight. The shift itself is not zero on the single frame under any of them, and the
three axes differ. The beat is the next carrier.

## To reproduce

`lorentz1q_runs/scripts/` holds the run scripts with the working directory as `L1Q_WORK`; the adaptive
pieces are `engine/crates/holon-kernel-ref/examples/l1piece.rs` (S1 with `SPEC_L1.md`'s phase, S2p with
`L1PIECE_PHASE=product`), the grids are `lorentz1q_runs/gpu_lane/` and `gpu_lane_product/` (CUDA, `build.sh`),
the reading is `engine/crates/holon-unify/examples/lorentz1q.rs WIN alt:<file>`. `pieces/` has every piece
at S1 (`k = 0 .. 9`) and S2p (`k = 5 .. 9`) and the test functions, `lane/` every grid value by depth,
`gates/` each gate's lines, `reading/` the tool's inputs.
