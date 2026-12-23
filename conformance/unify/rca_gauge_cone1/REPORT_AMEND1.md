# Group 2 on Lean's places: the contact tier and the N-walker host

Made under SPEC_READER Amendment 1 (`engine/kernel/SPEC_READER_AMEND1.md`, commit `baa0639e`), item 3.3. The family's PAIR_B pulses now fall after sub-steps 2, 3, 7, 8, 12 and 13 of the beat (Lean's face middles). Before the amendment they fell one sub-step later (3, 4, 8, 9, 13, 14). The banked records (`RCA_CONTACT_TIER_RESULTS.md`, `RCA_N_WALKER_RESULTS.md`, `RCA_CLUSTER_RESULTS.md`, `RCA_CAUSAL_RESULTS.md` and the `.out` files beside this one) stay as the record of the old schedule.

Kernels: `kernel_contact_simd.wasm` `26966504...` (was `a426bb25...`), `kernel_walkers_simd.wasm` `40908bcd...` (was `474fa987...`), `kernel_relational_simd.wasm` `c6195249...`, all built from the amended working tree (uncommitted) by `engine/kernel/build_relational_simd.sh`. Hosts: the amended `engine/kernel/walkers.mjs` (`rs_hit(1, step+1)`) and `engine/kernel/clusters.mjs` (causal side `min(L, 12t+2)`). Node v22.23.5.

## Old beside new

Every read is a floating-point comparison in the regime named; bars are the scripts' own.

| Quantity and regime | Old schedule | Lean's places |
|---|---:|---:|
| Full vs lifted relative, L = 6, K = (4pi/6, 0, -4pi/6), one beat | 1.44e-17 | 1.44e-17 (same bits) |
| Gauge covariance (independent site phases), L = 3, one beat | 4.74e-17 | 4.86e-17 |
| Full L = 3 vs source scatter and Taylor exponential, worst of four (theta, Q) | 4.14e-17 | 4.39e-17 |
| Spin minor of a product at coincidence, L = 4, theta = pi/24, Q = -1/3, one beat | 0.0218073 | 0.0146087 |
| Omit contact / omit links / swap momentum (plants, bar 1e-13) | 0.00501 / 0.03932 / 0.00737 | 0.00377 / 0.03968 / 0.00737 |
| 24-port reconstruction, worst of L = 6, 12, 18, 24 | 4.32e-17 | 3.35e-17 |
| Missing sixth port (plant), least of L = 6 to 24 | 7.14e-4 | 2.01e-4 |
| Resolvent at z = 1.2 + 0.3i, worst of eight solves | 3.37e-16 | 3.43e-16 |
| Squared-norm change, relative L = 6 to 24, worst | 9.77e-15 | 9.21e-15 |
| Two-walker restriction vs `pair_beat`, one beat | 2.20e-17 | 2.44e-17 |
| Triple collision vs Cartesian exponential | 3.35e-16 | 3.34e-16 (same bits) |
| Omitting contact in the N-walker host | 0.14545 | 0.14545 (same bits) |
| One-site check, Cartesian columns through occupancy 5 vs Taylor | 4.52e-16 | 4.52e-16 (same bits) |
| Linked vs full box, three walkers, L = 4, t = 1 / t = 2 | 2.84e-14 / 1.14e-13 | 2.84e-14 / 7.11e-15 |
| Held-out third contribution, N = 3, L = 4, t = 1 / t = 2 | 0.002592 / 0.05107 | 0.002943 / 0.05554 |
| Causal reweighting vs direct, L = 18, 24, N = 2, 3, all nine components | 2.85e-14 (sides 12, 14) | 2.84e-14 (sides 14, 16); side 12 misses by 6.05e-6 to 2.87e-5 |
| Omitting the reweighting (plant), least | 0.0389 (side 14) | 0.0387 (side 14), 0.0146 (side 16) |
| Interacting k = 0 addition return, L = 4, two labels, one beat | 0.9994601 + 0.0027178i | 0.9994058 + 0.0027175i |
| Aligned background survival, L = 4, two labels, one beat | 0.9994674679 | 0.9994130590 |
| 25-point differentiation vs SIMD jet, three probes, worst | 1.04e-12 | 1.33e-12 |
| Norm Hessian (bar 1e-10), worst | 7.11e-15 | 5.60e-14 |
| Gradient vs endpoint conjugation / one missing link (plant) | 7.76e-18 / 0.00244 | 7.87e-18 / 0.00246 |
| Free phase exp(-6ikt), twist 0.17, two beats | 7.09e-14 | 7.09e-14 (same bits) |
| First-pulse depletion closed form, L = 24, N = 192 | 2.628503e-5 | 2.628503e-5 (same bits) |
| Measured uniform-mode loss, L = 12, three same-class labels, one / two beats | 0.000235063 / 0.000570154 | 0.000237850 / 0.000609587 |
| First-pulse z-spin, N = 192, L = 24 | 0.9999647898836601 | 0.9999647898836601 (same bits) |

## The binomial rows at density 1/72, order three

| L | N | Parity replay tail (`causal:false`, whole box) | Causal side, old | Causal tail, old | Causal side, new | Causal tail, new | 1e-6 gate |
|---:|---:|---:|---:|---:|---:|---:|---|
| 6 | 3 | 0 | 6 | 0 | 6 | 0 | pass |
| 12 | 24 | 0.56190315 | 12 | 0.561903 | 12 | 0.561903 | NOT-READ |
| 18 | 81 | 0.99823529 | 12 | 0.572587 | 14 | 0.856313 | NOT-READ |
| 24 | 192 | 0.9999999967 | 12 | 0.575047 | 14 | 0.854942 | NOT-READ |

The parity replay's masses do not depend on where a pulse falls and print the same digits. The causal tails are the amendment's predicted 0.856313 and 0.854942. At L = 24 the causal run's largest kernel is 100.625 MiB (was 48.375 MiB at side 12).

## The causal support

On Lean's places the first PAIR_B pulse comes after X1 Y1, at place (1, 1, 0). The remaining path lengths after t beats are 6t - 1, 6t - 1 and 6t on x, y and z; the fixed-parity support is 6t x 6t x (6t + 1), and the least even box is 12t + 2 (14 at t = 1). The brief's "inside min(L, 12t)" does not hold on the amended places: the reweighting from side 12 misses the direct L = 18 and L = 24 answers by 6.05e-6 to 2.87e-5 (N = 2, 3), above the 1e-10 bar. From sides 14 and 16 it agrees within 2.84e-14. The amended host uses min(L, 12t + 2).

## Scripts run as they are, and copies

- `run.mjs --bench` (`contact.mjs`): stops at its pin, line 8: it reads `26966504...` against the pinned `a426bb25...`. A scratch copy with only the pin changed (old referee, contact after frame hops 2 and 3) fails its first contact gate: scatter at theta = pi/24, Q = 0 reads 0.00304 against the 1e-13 bar. The referee sees the move.
- `contact_places_amend.mjs` is `contact.mjs` with the pin `26966504...` and the referee test `h===1||h===2` (contact after frame hops 1 and 2, after 2 and 3 sub-steps). All checks pass. `contact_places_amend.out` was made at 21:20:47 by a `run.mjs` copy whose contact mode imported it; the gauge-cone group (group 1) has since written `run_places_amend.mjs` for its replay modes, whose contact mode imports `contact.mjs`. Replay this run with `node conformance/unify/rca_gauge_cone1/contact_places_amend.mjs --bench`: run directly (21:27:59) it printed the same check lines, bit for bit.
- `walkers.mjs --bench`, `run.mjs clusters [--bench]`, `uniform.mjs` and the channels part of `run.mjs channels --bench` run unchanged and pass.
- `causal.mjs` (reached by `run.mjs channels --bench`) hard-codes the reweighting sides 12 and 14 and asserts on both. Run as it is, it stops at its first row: L = 18, N = 2, side 12 reads 1.435e-5 against the 1e-10 bar (`causal_asis_places_amend.out`). `causal_places_amend.mjs` reweights from sides 12, 14 and 16, prints all three and asserts only on sides 14 and 16 (at least 12t + 2), because side 12 now lies below the support; its population rows run unchanged through the amended host. All asserts pass.

## Timings (one process at a time, nice -n 19; other workflows shared the machine)

| Run | Load average at start / end (1 min) | Old | New |
|---|---|---|---|
| Contact beat, median ms, L = 6 full / relative L = 6, 12, 18, 24 | 1.40 / 1.80 | 46.558 / 0.169, 1.382, 4.514, 10.567 | 57.703 / 0.196, 1.638, 5.322, 12.652 |
| N-walker, 3 at L = 3 full, 1 / 2 / 4 workers, ms per beat | 1.99 / 10.23 | 41.20 / 21.73 / 12.05 | 58.34 / 49.59 / 45.87 |
| N-walker, 5 at L = 2 full, 1 / 2 / 4 workers | 1.99 / 10.23 | 538.33 / 287.70 / 150.91 | 906.53 / 1095.76 / 1068.95 |
| N-walker, 3 at L = 6 even, 1 / 2 / 4 workers | 1.99 / 10.23 | 41.84 / 21.90 / 12.32 | 66.47 / 74.94 / 100.37 |
| Parity cluster profile, s, L = 6 / 12 / 18 / 24 | 9.81 / 9.15 | 0.104 / 0.227 / 1.396 / 6.978 | 0.372 / 1.015 / 9.491 / 48.394 |
| Causal cluster profile, s, L = 6 / 12 / 18 / 24 | 8.05 / 8.44 | 0.094 / 0.192 / 0.193 / 0.195 | 0.412 / 0.895 / 1.805 / 1.898 |

The walker and cluster timings ran at a load average of 8 to 10 on a machine shared with other workflows; their ratios to the old record measure the contention, not the amendment. The amendment changes one shift count per hop.

## Files

`contact_places_amend.mjs`, `causal_places_amend.mjs`; outputs `contact_places_amend.out`, `walkers_places_amend.out`, `projector_check_places_amend.out`, `clusters_places_amend.out`, `channels_places_amend.out`, `causal_places_amend.out`, `causal_asis_places_amend.out`, `uniform_places_amend.out`. `run.mjs clusters` without `--bench`, run from this directory, printed the same 27 check lines as the `--bench` run.
