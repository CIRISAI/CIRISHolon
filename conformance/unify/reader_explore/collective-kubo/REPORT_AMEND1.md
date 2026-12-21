# collective-kubo, rerun on SPEC_READER Amendment 1 (Lean's places)

**Amendment.** `engine/kernel/SPEC_READER_AMEND1.md` (commit `baa0639e`), item 2.2. The contact pulses after 0-based hops 1, 2, 6, 7, 11, 12 (after sub-steps 2, 3, 7, 8, 12, 13: Lean's face middles, PAIR_B); the old record pulsed after hops 2, 3, 7, 8, 12, 13. Hosts and kernels as amended in the worktree (uncommitted when run, 2026-12-21, 21:43 to 21:48 UTC): `walkers.mjs` reads `rs_hit(1, step + 1)` and pins `kernel_walkers_simd.wasm` `40908bcd...63a8` (old `474fa987...1583`); `collective.mjs` pulses at frame ranks 1 and 2 (old 2 and 3); `clusters.mjs` and `collective_boxes.mjs` take the causal window `12 beats + 2` (old `12 beats`); `kernel_contact_simd.wasm` `26966504...77df` (old `a426bb25...b3f1`); `kernel_collective_simd.wasm` `5c09dbb3...4bdd` is not rebuilt (it reads no schedule).

`REPORT.md` and every `.out` file without the suffix stay the record of the old places. This file and the `*_places_amend*` files are the record of Lean's places. Regime of every number unless stated: theta = pi/24, q = -1/3, every label in the uniform spatial mode with spins up along z, kernel site = half cell, beat = 15 hops = 3 frames, wave vector 2 pi/L.

## 0. Before and after

**kappa(t)**, the time-resolved loss of the transverse velocity-current correlator per unit partner density, `-ln R(t) L^3 / ((N-1) t)` in site^3 per beat, axes (0,1) (`corr.mjs`):

| box, labels | old: t = 1, 2, 4, 8 | Lean's: t = 1, 2, 4, 8 | later, old -> Lean's |
|---|---|---|---|
| L=3, N=2 | 0.1609, 0.1730, 0.1962, 0.2468 | 0.1339, 0.1442, 0.1644, 0.2095 | t=12: 0.2875 -> 0.2472; t=16: 0.3105 -> 0.2705 |
| L=3, N=3 | 0.1613, 0.1735, 0.1963, 0.2440 | 0.1343, 0.1448, 0.1648, 0.2083 | t=16: 0.2943 -> 0.2601 |
| L=4, N=2 | 0.1251, 0.1590, 0.2202, 0.3022 | 0.0967, 0.1309, 0.1937, 0.2825 | t=12: 0.3211 -> 0.3115; t=16: 0.2929 -> 0.2944; t=24: 0.2146 -> 0.2331 |
| L=4, N=3 | 0.1252, 0.1592, 0.2202, 0.3014 | 0.0969, 0.1312, 0.1940, 0.2829 | t=10: 0.3182 -> 0.3051 |
| L=6, N=2 | 0.1605, 0.1721, 0.1937, 0.2390 | 0.1336, 0.1436, 0.1627, 0.2039 | t=12: 0.2719 -> 0.2356; t=16: 0.2867 -> 0.2523 |
| L=8, N=2 | (t=2) 0.1106, (4) 0.1203, (8) 0.1495 | 0.1088, 0.1180, 0.1456 | |
| L=10, N=2 | 0.1157, 0.1269, 0.1208, (t=6) 0.1394 | 0.1137, 0.1238, 0.1153, (t=6) 0.1332 | |
| L=12, N=2 | 0.1119, 0.1115, 0.1211, (t=6) 0.1278 | 0.1021, 0.1026, 0.1127, (t=6) 0.1199 | |
| L=2, N=2, 3, 4, 5 (kappa(1)) | 0.2602, 0.2608, 0.2611, 0.2612 | the same to every printed digit; R(12) = 1.00000000 for every N | |

Orientation, L = 4, N = 2, t = 1, 4, 8: (2,0): 0.1358, 0.2674, 0.3960 -> 0.1562, 0.2720, 0.3887; (1,2): -0.1372, -0.0233, +0.1100 -> -0.1337, -0.0107, +0.1343. L = 6, N = 2: (2,0): 0.1494, 0.1969, 0.2666 -> 0.1611, 0.2022, 0.2598; (1,2): -0.1441, -0.1042, -0.0361 -> -0.1453, -0.1011, -0.0281.

**Window sums at N = 2, one beat, L = 4 to 24** (`transverseReturn`; `added L^3/2` per label per unit partner density, site^3):

| L | (0,1) old -> Lean's | (1,2) old -> Lean's | (2,0) old -> Lean's | sum of three, old -> Lean's | `Im second L^3/2`, (0,1), old -> Lean's |
|---|---|---|---|---|---|
| 4 | -0.0861 -> -0.3020 | 0.4516 -> 0.5913 | 0.0050 -> 0.0152 | 0.370 -> 0.305 | 0.0248 -> 0.0509 |
| 6 | 0.0904 -> 0.0590 | 0.2329 -> 0.2817 | 0.0845 -> 0.0615 | 0.408 -> 0.402 | 0.1203 -> 0.1528 |
| 8 | 0.0420 -> 0.0060 | 0.3875 -> 0.4548 | 0.0894 -> 0.0103 | 0.519 -> 0.471 | 0.2350 -> 0.2889 |
| 10 | -0.1733 -> -0.1936 | 0.7422 -> 0.8772 | -0.1777 -> -0.3137 | 0.391 -> 0.370 | 0.2654 -> 0.3251 |
| 12 | -0.4894 -> -0.5237 | 1.0794 -> 1.2785 | -0.4280 -> -0.5783 | 0.162 -> 0.176 | 0.2501 -> 0.3087 |
| 14 | -0.8160 -> -0.8854 | 1.3506 -> 1.6014 | -0.5779 -> -0.7230 | -0.043 -> -0.007 | 0.2206 -> 0.2749 |
| 16 | -1.1104 -> -1.2267 | 1.5583 -> 1.8497 | -0.6537 -> -0.7844 | -0.206 -> -0.161 | 0.1905 -> 0.2400 |
| 18 | -1.3607 -> -1.5247 | 1.7167 -> 2.0393 | -0.6850 -> -0.7999 | -0.329 -> -0.285 | 0.1638 -> 0.2090 |
| 20 | -1.5684 -> -1.7768 | 1.8388 -> 2.1854 | -0.6927 -> -0.7923 | -0.422 -> -0.384 | 0.1414 -> 0.1828 |
| 22 | -1.7394 -> -1.9871 | 1.9341 -> 2.2994 | -0.6882 -> -0.7742 | -0.494 -> -0.462 | 0.1228 -> 0.1611 |
| 24 | -1.8803 -> -2.1621 | 2.0094 -> 2.3896 | -0.6779 -> -0.7522 | -0.549 -> -0.525 | 0.1075 -> 0.1432 |

`Im second L^3/2` for (0,1) still peaks at L = 10 and falls as q falls. For (1,2) and (2,0) its sign flips at most boxes (for example L = 24: -0.0293 -> -0.0241 and +0.0031 -> -0.0031).

**Pair additivity, one beat, L = 4** (`transverseReturn`, added(N=3)/added(N=2), Im second(N=3)/Im second(N=2), pairs 3/1): (0,1): 2.9671, 2.9796 -> 2.9822, 2.9851; (1,2): 3.0017, 3.0876 -> 3.0067, 3.1605; (2,0): 3.0192, 3.1069 -> 2.9900, 3.4699. The added part stays within 0.6 % of 3 (old 1.1 %); the response part of (2,0) is 15.7 % above 3 (it is 5.4e-5 at N = 2, the smallest of the six).

## 1. What the rerun says

Every finding of `REPORT.md` sections 0 to 5 holds at Lean's places:
1. The family computes one transverse object, and its two hosts agree: occupation recursion against exact tensor, N = 3, L = 4, one beat, 1.95e-14 (old 5.6e-12). `transverseReturn` against `current`, N = 2, L = 4, beats 2: 3.47e-15 (old 9.78e-16); `addedReturn` against `addition`: 2.85e-14 (old 2.73e-14). The unitarity check `normHessian` is at most 1.76e-9 (N = 5, L = 2).
2. A Kubo shear viscosity is not readable from it, for the five reasons of `REPORT.md` section 2; none of them reads the schedule.
3. The contact-added loss is proportional to the number of partners: at fixed box kappa(t) for three labels repeats two labels to 3 digits through beat 8 (L = 4: 0.0967 against 0.0969 at t = 1, 0.2825 against 0.2829 at t = 8; L = 3: 0.1339 against 0.1343). At beat 1 kappa is 0.097 to 0.134 site^3/beat on L = 3 to 12 (old 0.11 to 0.16); it rises to 0.25 to 0.31 by beats 12 to 16 on L = 3, 4, 6 (old 0.29 to 0.32) and is nearly flat on L = 12 (0.102 to 0.120 over beats 1 to 6; old 0.112 to 0.128). Loss per beat on L = 12, beats 1 to 6: 5.91e-5, 5.94e-5, 6.21e-5, 6.52e-5, 6.73e-5, 6.94e-5 (old 6.48e-5, 6.45e-5, 6.73e-5, 7.01e-5, 7.20e-5, 7.40e-5). On L = 4 the ratio levels at R = 0.9217, 0.9163 at t = 20, 24 (old 0.9250, 0.9227). Orientation dependence and the sign flip of (1,2) in the first beats stay.
4. The window sum is not a sign-definite damping: on L = 6, N = 2 the cumulative added part stays positive through three beats for (1,2) and (2,0); for (0,1) it is +5.46e-4, +1.78e-4, -2.03e-4 at beats 1 to 3 (old +8.37e-4, +4.13e-4, +3.15e-5); on L = 3 the (1,2) pair adds coherence (G = -2.86e-2 to -1.96e-2; old -2.45e-2 to -1.82e-2).

At Lean's places the beat-1 kappa on axes (0,1) falls by 16.8 % on L = 3 and L = 6 and by 22.7 % on L = 4, and by 1.6 to 8.8 % on L = 8 to 12 (L = 8 read at t = 2).

L = 2 does not move at all: kappa and survival at every beat and every N equal the old to every printed digit.

## 2. The hosts' records, reproduced at Lean's places (`reproduce_places_amend.out`)

`reproduce.mjs` run as it is; its `record` fields are the old places' and it prints them beside the new reads.

| host, regime | old places (record) | Lean's places |
|---|---|---|
| `collective` N=3, L=6, beats 2, rank 2: error against `sample`; mass[0] | 1.1368683772161603e-13; 0.9897266267489815 | 1.1368683772161603e-13; 0.9897980061078617 |
| `pairReturn` N=3, L=12, depth 1: delta; norms[0] | 3.2025316158978967e-6; 0.12998738111876146 | 2.141122735110912e-6; 0.12998738111876146 |
| `transverseReturn` N=2, one beat, tangentNorm2 at L = 6, 12, 18, 24 | 1.0008368192282722, 13.927636838109775, 23.80793370774066, 28.58014124283725 | 1.0005458974504624, 13.927597090624312, 23.807877457696613, 28.58010047525829 |
| `cluster` L=6, [3], order 3, one beat: estimate z; dz/dA(y); d2 | 0.9996334997395512; 11.992524510463012; -143.89904851662976 | 0.9996750561779021; 11.994016560974517; -143.92407149935772 |
| `addition` N=2, L=4, k=0, beats 1, 2 | [0.99946010, 0.00271780], [0.99785088, 0.00538480] | [0.99940584, 0.00271750], [0.99763686, 0.00537002] |
| `current` N=2, L=4, one beat, (0,1), (1,2), (2,0); survival | 3.9973086987878768, 4.014111093577957, 4.00015553072989; 0.9994674678732868 | 3.990563162667987, 4.018477906993134, 4.000475499744605; 0.9994130590436244 |
| `boxes` 1/72, one beat, rank 1 bound at L = 12, 18, 24 | 1.108605, 1.235935, 1.268063 | 1.108605, 1.786175, 1.833468 |
| `boxes` 1/72, one beat, depth 1 bound at L = 12, 18, 24 | 0.110938, 0.121210, 0.123791 | 0.110938, 0.120183, 0.122997 |

All `boxes` rows stay `ok: false`. At L = 18 and 24 the causal side is now 14 (old 12; `12 beats + 2`, amendment item 3.3); at L = 12 it is the box, so the L = 12 bounds do not move.

## 3. How it was run

From `conformance/unify/reader_explore/collective-kubo/`, Node v22.23.5, `nice -n 19 taskset -c 0-1`, workers <= 2, one run at a time:

| command | output | wall s | load average before |
|---|---|---|---|
| `node reproduce.mjs` | `reproduce_places_amend.out` | 55.8 | 1.96 2.62 3.18 |
| `node transverse.mjs 1` | `transverse1_places_amend.out` | 25.7 | 3.12 2.80 3.21 |
| `node transverse.mjs 2` | `transverse2_places_amend.out` | 34.9 | 2.94 2.80 3.20 |
| `node transverse.mjs 3` | `transverse3_places_amend.out` | 33.9 | 2.34 2.67 3.14 |
| `node corr.mjs a`, `b`, `c`, `e` | `corr_{a,b,c,e}_places_amend.out` | 23.1, 10.3, 31.2, 73.0 | 2.19 ... 1.43 |
| `node corr.mjs d all`, `f all` | `corr_{d,f}_places_amend.out` | 3.6, 0.2 | 1.19 2.02 2.81 |
| `node post_places_amend.mjs` | `post_places_amend.out` | 0.04 | 1.17 2.00 2.80 |
| `node knudsen.mjs` | `knudsen_places_amend.out` | 0.04 | 1.17 2.00 2.80 |

The banked `corr_d.out` and `corr_e.out` carry a trailing `exitd=0` / `exite=0` line from their runner; the new files do not.

Copies, and why (banked files unchanged):
- `post_places_amend.mjs`: reads `transverse{1,2,3}_places_amend.out` and `corr_{a..e}_places_amend.out` in place of the banked names (it reads fixed names).
- `knudsen.mjs` hard-codes kappa = 0.11, 0.16, 0.30, 0.40 (the old places' range) and prints `knudsen.out` byte for byte. At Lean's places the beat-1 range is 0.097 to 0.134 and the late range 0.25 to 0.31: the size estimate at density 1/72 becomes a loss per beat of 1.3e-3 to 4.3e-3 and a path of 4.4e3 to 1.4e3 sites (arithmetic, `6 / (kappa / 72)`). Not rerun with new constants: the brief keeps the banked script.
- `bounds.mjs` is count-based and stands (not rerun).
- Controls that take no pulse, unchanged: `corr_f` (theta = 0) prints `corr_f.out` line for line apart from its `ms` lines; the one-label free values in `transverse1` equal the old ones to every digit.
