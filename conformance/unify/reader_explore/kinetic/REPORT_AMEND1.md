# Explorer "kinetic", rerun on SPEC_READER Amendment 1 (Lean's places)

**Amendment.** `engine/kernel/SPEC_READER_AMEND1.md` (commit `baa0639e`), item 2.2: the contact tier's `$pair_run` reads `rs_hit(1, h + 1)` after the shift of hop `h`. PAIR_B now pulses after sub-steps 2, 3, 7, 8, 12 and 13 of the beat (0-based hops 1, 2, 6, 7, 11, 12, just shifted), Lean's face middles. The old record pulsed after sub-steps 3, 4, 8, 9, 13 and 14. Kernel: `engine/kernel/kernel_contact_simd.wasm`, 13,813 B, sha256 `26966504a62faf486788de648bb19aa145920b11e4be2e14b46d5f2742fe77df` (old: 13,807 B, `a426bb25...b3f1`). The amendment's code change was in the worktree, uncommitted, when these runs were made (2026-12-21, 21:23 to 21:29 UTC).

`REPORT.md` and every `out_*` file without the suffix stay the record of the old places. This file and the `*_places_amend*` files are the record of Lean's places.

## 0. Before and after

Regime of every row unless stated: `kernel_contact_simd.wasm` relative mode, `theta = pi/24`, `q = -1/3`, six PAIR_B pulses a beat, two labelled walkers on the cell sublattice, spins maximally mixed (four band pairs), total momentum twist-averaged, LCG seed 777. A beat is 3 frames.

| quantity, regime | old places | Lean's places |
|---|---|---|
| one-beat out-rate `P_out x cells`, L = 12 to 24 pooled (inverse-variance) | 0.05538 +- 0.00017 cells^3/beat | 0.05480 +- 0.00018 cells^3/beat |
| `gamma_out`, one beat, same pool | 0.01846 cells^3/frame | 0.01827 cells^3/frame |
| `gamma_out`, one beat, L = 6, 8, 12, 16, 20, 24 (cells^3/frame) | 0.01863, 0.01792, 0.01836, 0.01853, 0.01858, 0.01854 | 0.01778, 0.01759, 0.01824, 0.01831, 0.01827, 0.01825 |
| `P_out x cells` standard error, same six boxes | 2.8e-4, 3.5e-4, 2.5e-4, 3.4e-4, 4.2e-4, 5.5e-4 | 2.5e-4, 4.1e-4, 2.7e-4, 3.4e-4, 4.3e-4, 5.4e-4 |
| `gamma_v`, `gamma_J`, `gamma_P`, `gamma_eta`, `gamma_eta` normal, one beat, L = 24 (cells^3/frame) | 0.018864, 0.017050, 0.016215, 0.017875, 0.005775 | 0.018574, 0.016807, 0.017306, 0.017726, 0.005360 |
| Umklapp share, one beat, L = 24 | 0.637 | 0.666 |
| band-change share, one beat, L = 24 | 0.738 | 0.737 |
| cumulative `P_out x cells` at beat 4, L = 12, 16, 20, 24 | 0.2431, 0.2436, 0.2406, 0.2401 | 0.2424, 0.2407, 0.2363, 0.2357 (standard errors 0.0014 to 0.0028) |
| per-beat increments, L = 24, seed 777, 640 states, beats 1 to 8 | 0.0556, 0.0575, 0.0629, 0.0640, 0.0642, 0.0642, 0.0644, 0.0645 | 0.0547, 0.0564, 0.0618, 0.0628, 0.0630, 0.0631, 0.0634, 0.0635 |
| stationary rate, beats 4 to 8, L = 24, seed 777 | 0.06431 cells^3/beat = 0.02144 cells^3/frame | 0.06324 cells^3/beat = 0.02108 cells^3/frame |
| stationary over one-beat, seed 777; seed 4242 | 1.156; 1.164 | 1.155; 1.153 |
| stationary window, L = 24, seed 4242, 448 states (`gamma_out`, `v`, `J`, `P`, `eta`, `eta` normal, cells^3/frame) | 0.021684, 0.021280, 0.018053, 0.018294, 0.020881, 0.007125 | 0.021291, 0.020975, 0.017707, 0.019449, 0.020735, 0.006788 |
| share of scattered weight within pi/8 of the quasi-energy shell, beats 1 to 8, seed 4242 | 0.144, 0.277, 0.391, 0.495, 0.588, 0.670, 0.738, 0.794 | 0.142, 0.276, 0.390, 0.494, 0.587, 0.669, 0.737, 0.793 |
| kernel one beat (L = 24) over six incoherent pulses (0.054143 cells^3/beat) | 1.0274 | 1.0110 |
| fixed-momentum one-beat rate, L = 12, ten momenta, mean and spread | 0.05521, -3.4 % to +2.2 % | 0.05476, -3.1 % to +2.9 % |

Closure (molecular chaos and the first Chapman-Enskog approximation, unchanged; `k4_closure_places_amend.mjs`):

| quantity | old, one beat | new, one beat | old, stationary | new, stationary |
|---|---|---|---|---|
| `n nu` (cells^2/frame at n walkers/cell) | 2.4010 | 2.4212 | 2.0553 | 2.0698 |
| `n D_self` | 3.4987 | 3.5532 | 3.1014 | 3.1465 |
| `n x` mean free path (cells) | 23.998 | 24.388 | 20.520 | 20.899 |
| `n nu / c_s` (cells) | 9.346 | 9.425 | 8.000 | 8.057 |
| Schmidt-like `nu / D_self` | 0.686 | 0.681 | 0.663 | 0.658 |
| `gamma_P / gamma_eta` | 0.907 | 0.976 | 0.876 | 0.938 |
| Navier-Stokes window: `q_lo / q_hi` (empty when above 1) | 1.97 | 2.06 | 1.94 | 2.03 |
| density mode diffusive beyond (cells) | 189/n | 192/n | 179/n | 182/n |
| density for water's `(nu/c_s)/spacing = 2.2` | 8.76 per cell | 8.87 per cell | 6.93 per cell | 7.01 per cell |
| tier at which `nu` reads water's, n = 1 | 41.69 | 41.68 | 41.83 | 41.82 |

The sound-like speed `c_s = 0.2569 cells/frame` and every zone moment are the free walk's (`k2_free.mjs`, theta = 0): they take no pulse and stand.

## 1. What the rerun says

The one-beat rate moves by 1.1 % (pooled 0.05538 to 0.05480 cells^3/beat, 3.4 standard errors of the difference at L = 12 to 24), the stationary rate by 1.7 % (0.02144 to 0.02108 cells^3/frame, seed 777). The share of scattered weight that is Umklapp rises from 0.64 to 0.67 at L = 24, and `gamma_P` (zone-folded total momentum) rises by 6.7 % at one beat (0.016215 to 0.017306) and by 6.3 % in the stationary window (0.018294 to 0.019449), so `gamma_P / gamma_eta` rises from 0.88 to 0.94 (stationary). Every finding of `REPORT.md` sections 0 to 6 holds at Lean's places with these numbers: the rate converges from L = 12; a stationary rate exists from beat 4 at about 1.15 times the one-beat rate; every transport weight is within 17 % of the out-rate; the Navier-Stokes window is empty at every density (ratio 2.03 stationary, 2.06 one beat); no tier reads both water's `nu` and water's sound.

The 2.7 % excess of one beat over six incoherent pulses (owed (iv) in `REPORT.md`) is 1.1 % at Lean's places. The excess depends on where in the beat the six pulses fall; the closed form does not.

## 2. The kernel is driven (item 1), at Lean's places

`k1_reproduce.mjs` run as it is (`out_k1_places_amend.txt`). Its `record` numbers are the old places' and it prints them beside the new reads:

| read, regime | old places (record) | Lean's places |
|---|---|---|
| largest 2x2 spin minor, full mode L = 4, product state at coincidence, one beat | 0.021807283568078147 | 0.014608659850318985 |
| same, theta = 0 | 0 | 0 |
| relative mode, K = (4pi/L, 0, -4pi/L), forward then inverse, L = 6, 12, 18, 24 | 6.9735e-17, 3.4564e-17, 2.7014e-17, 1.1309e-17 | the same to every printed digit |
| squared-norm change after one beat, same boxes | 2.4425e-15, 7.4385e-15, 8.8818e-16, 9.7700e-15 | 2.6645e-15, 6.3283e-15, 2.4425e-15, 9.2149e-15 |
| full L = 3, record's links: omit contact; omit links | 0.00501485329794265; 0.03932012491277671 | 0.003774923280022573; 0.03968267182382437 |

`k3_record.mjs` (`out_k3_record_places_amend.txt`), K = 0, kappa = 0, lane 00, even class, loss of the uniform mode after 1 to 6 beats:
- L = 12: old 1.17538e-4, 2.85134e-4, 5.86626e-4, 9.97912e-4, 1.51975e-3, 2.15304e-3; new 1.18940e-4, 3.04878e-4, 6.39365e-4, 1.08950e-3, 1.66012e-3, 2.35847e-3.
- L = 6: old 1.15252e-3 ... 2.84032e-2; new 1.12567e-3, 3.38150e-3, 7.47998e-3, 1.30792e-2, 2.02446e-2, 2.88213e-2.
- L = 24: old 1.48531e-5 ... 2.04449e-4; new 1.50275e-5, 3.78379e-5, 7.57241e-5, 1.16527e-4, 1.68612e-4, 2.25722e-4.

Controls that take no pulse and so must not move, and did not: the free control (theta = 0, the plane wave stays) 9.95e-16, 8.67e-16, ... at every L, equal to the old to every digit; the odd-class leak 0.

## 3. How it was run

From `conformance/unify/reader_explore/kinetic/`, Node v22.23.5, `nice -n 19`, one thread, one run at a time. Arguments are the banked JSON's (`states = nK x nKappa x 4`, nKappa = 4); they were confirmed by rerunning `k3_collide.mjs 6 200 4 4 777` on the old kernel (`a426bb25`, from `git show HEAD`), which printed `out_k3_L6.json`'s `g_out` and standard error to every digit.

| command | output | wall s | load average before |
|---|---|---|---|
| `node k1_reproduce.mjs` | `out_k1_places_amend.txt` | 0.4 | 7.65 3.78 2.12 |
| `node k3_collide_places_amend.mjs 6 200 4 4 777` | `out_k3_L6_places_amend.json` | 4.2 | 7.65 3.78 2.12 |
| `... 8 200 4 4 777` | `out_k3_L8_places_amend.json` | 9.8 | 8.16 3.95 2.19 |
| `... 12 200 4 4 777` | `out_k3_L12_places_amend.json` | 30.8 | 8.46 4.08 2.24 |
| `... 16 100 4 4 777` | `out_k3_L16_places_amend.json` | 38.9 | 10.23 5.02 2.62 |
| `... 20 60 4 4 777` | `out_k3_L20_places_amend.json` | 45.2 | 9.52 5.41 2.84 |
| `... 24 40 4 8 777` | `out_k3_L24_places_amend.json` | 89.1 | 9.06 5.89 3.13 |
| `node k3b_fixedk.mjs 12 4` | `out_k3b_L12_places_amend.txt` | 62.5 | 8.33 6.43 3.58 |
| `node k3c_multibeat_places_amend.mjs 24 28 4 8 4242` | `out_k3c_L24_places_amend.txt` | 80.0 (its own `ms`) | 8.06 6.64 3.84 |
| `node k3_record.mjs` | `out_k3_record_places_amend.txt` | 0.2 | 5.34 6.17 3.91 |
| `node k4_closure_places_amend.mjs` | `out_k4_places_amend.txt` | 4.6 | 5.34 6.17 3.91 |
| `node k5_tiers.mjs` | `out_k5_places_amend.txt` | 0.03 | 5.23 6.14 3.91 |
| `node k5_tiers_places_amend.mjs` | `out_k5_places_amend_constants.txt` | 0.03 | (after the batch) |

The load came from other sessions' jobs on the 4-core machine; the timings are wall times under that load and carry no other claim.

Copies, and why each was made (banked files unchanged):
- `walk_places_amend.mjs`: `PULSE` at 0-based hops 1, 2, 6, 7, 11, 12. `PULSE` is declared in `walk.mjs` and used by no script (the amendment says the same), so this copy changes no number; it states the places.
- `k3_collide_places_amend.mjs`, `k3c_multibeat_places_amend.mjs`: import `walk_places_amend.mjs`; otherwise byte-identical.
- `k4_closure_places_amend.mjs`: reads `out_k3_L24_places_amend.json` and `out_k3c_L24_places_amend.txt` in place of the banked outputs (it reads its inputs by fixed name), and imports `walk_places_amend.mjs`.
- `k5_tiers.mjs` hard-codes `n nu` = 2.4010 and 2.0553 and the mean free path 20.52 cells from the old `out_k4.txt`. Run as it is, it prints `out_k5.txt` byte for byte: its numbers are the old places'. `k5_tiers_places_amend.mjs` replaces the three constants with 2.4212, 2.0698 and 20.899 from `out_k4_places_amend.txt`. On whole tiers (stationary): tier 42 reads water's `nu` at n = 1.215 per cell (old 1.207); tier 43 would need 3.646 (old 3.620), above three; mean free path 3.376e-14 m (old 3.338e-14 m).
- Hard-coded constants left as they are: `k3_collide.mjs` normalises with the free walk's zone moments `<v^2> = 0.197995`, `<p_x^2 v_y^2> = 0.141192`; they take no pulse and stand.
- `k2_free.mjs` (theta = 0) is not rerun: it takes no pulse.
