# Explorer "shear-exact", rerun on SPEC_READER Amendment 1 (Lean's places)

**Amendment.** `engine/kernel/SPEC_READER_AMEND1.md` (commit `baa0639e`), item 2.2. The walker hosts read `rs_hit(1, step + 1)` after the shift of hop `step` (`engine/kernel/walkers.mjs`, pin `40908bcd...`). The contact now pulses after 0-based hops 1, 2, 6, 7, 11, 12 (after sub-steps 2, 3, 7, 8, 12, 13: Lean's face middles, PAIR_B). The old record pulsed after hops 2, 3, 7, 8, 12, 13. Kernel: `engine/kernel/kernel_walkers_simd.wasm`, 15,285 B, sha256 `40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8` (old: 15,279 B, `474fa987...1583`). The code change was in the worktree, uncommitted, when these runs were made (2026-12-21, 21:29 to 21:52 UTC).

`REPORT.md`, `out/` and the scripts without the suffix stay the record of the old places. This file, `out_places_amend/` and the `*_places_amend*` files are the record of Lean's places. Regime of every number unless stated: theta = pi/24, q = -1/3, even parity class, lattice unit half a cell, a beat is 3 frames, `g = R V_class / ((N-1) T)` in half-cell^3 per beat.

## 0. Before and after

**gamma_2 at T = 1 (echo, `g_echo(1)`), half-cell^3 per beat:**

| L (N = 2) | 4 | 6 | 8 | 10 | 12 | 16 | 20 |
|---|---|---|---|---|---|---|---|
| old places | 0.0673 | 0.0611 | 0.0563 | 0.0554+-0.0013 | 0.0573+-0.0015 | 0.0555+-0.0018 | 0.0547+-0.0010 |
| Lean's places | 0.1102 | 0.0575 | 0.0554 | 0.0561+-0.0012 | 0.0549+-0.0011 | 0.0549+-0.0016 | 0.0537+-0.0020 |
| at T = 4, old | 0.2461 | 0.0813 | 0.0766 | 0.0622+-0.0005 | 0.0597+-0.0006 | 0.0606+-0.0006 | 0.0591+-0.0004 |
| at T = 4, Lean's | 0.3815 | 0.0734 | 0.0742 | 0.0610+-0.0005 | 0.0586+-0.0004 | 0.0603+-0.0008 | 0.0580+-0.0009 |

N = 3: L = 4: 0.0669 -> 0.1092; L = 6: 0.0609 -> 0.0573; L = 8: 0.0564 -> 0.0553 (T = 1).

**g(8) (echo, T = 8):** N = 2, L = 4: 0.3749 -> 0.4784; L = 6: 0.1092 -> 0.1000; L = 8: 0.1492 -> 0.1448; L = 10: 0.0686+-0.0003 -> 0.0670+-0.0003; L = 12: 0.0633+-0.0004 -> 0.0630+-0.0002. N = 3, L = 4: 0.2981 -> 0.3409; L = 6: 0.1077 -> 0.0987.

**Raw echo losses R(T), N = 2:** L = 12: 2.6531e-4 +- 7.0e-6 -> 2.5399e-4 (T = 1); 2.3444e-3 -> 2.3333e-3 (T = 8). L = 20: 5.4653e-5 +- 1.0e-6 -> 5.3684e-5 (T = 1); 2.3654e-4 -> 2.3218e-4 (T = 4). L = 8: 8.7962e-4 -> 8.6584e-4 (T = 1); 4.0223e-2 -> 3.9190e-2 (T = 12). L = 4: 8.4104e-3 -> 1.3776e-2 (T = 1); 5.6757e-1 -> 5.0495e-1 (T = 12).

**R(y1)/R(q0) at T = 1** (echo loss read at k = 2 pi/L over k = 0), N = 2: L = 4: 1.0743 -> 1.0120; L = 6: 1.0149 -> 1.0113; L = 8: 1.0017 -> 0.9988; L = 10: 1.0028 -> 1.0026; L = 12: 0.9998 -> 1.0014; L = 16: 1.0006 -> 1.0002; L = 20: 1.0018 -> 1.0002.

**g(T)/g(1), the rise of the rent with beats:** L = 10: g(2) 1.021 -> 0.999, g(4) 1.121 -> 1.087, g(8) 1.238 -> 1.194. L = 12: 1.004 -> 1.013, 1.041 -> 1.069, g(8) 1.105 -> 1.148. L = 16: 1.018 -> 1.021, 1.092 -> 1.097. L = 20: 1.015 -> 1.009, 1.082 -> 1.081. L = 8: g(12) 3.811 -> 3.772. L = 6: g(12) 2.487 -> 2.464. L = 4: g(12) 5.624 -> 3.055, and g(T)/g(1) at T = 2, 3, 4: 1.964, 2.859, 3.657 -> 1.943, 2.778, 3.462.

**Against six independent pulses** (0.063574 half-cell^3 per beat, the hand formula; `pulse.mjs` takes one pulse with no schedule and prints the same 0.9894043786 retention at Lean's places): g(1) over it, L = 4, 6, 8, 10, 12, 16, 20: 1.058, 0.960, 0.886, 0.872, 0.901, 0.874, 0.860 -> 1.733, 0.905, 0.872, 0.883, 0.863, 0.864, 0.844. In cells and frames at L = 20: 2.277e-3 -> 2.237e-3 cell^3 per frame.

## 1. What the rerun says

From L = 6 up, every read moves by 0.2 % to 10 % and every finding of `REPORT.md` holds at Lean's places:
1. The joint walk charges no rent: the kernel's own inverse returns every amplitude (largest error 1.13e-17 to 3.44e-15 over the ten echo regimes; old 1.14e-17 to 4.96e-15) and the mode reads 1.000000000000 again (0.999999999999987 to 1.000000000000003).
2. The one-walker view pays a rent linear in the partners and in 1/L^3: gamma_2 at T = 1 is 0.0537 to 0.0561 half-cell^3 per beat for L = 8 to 20 (old 0.0547 to 0.0573), 0.84 to 0.88 of six independent pulses (old 0.86 to 0.90). Per partner, N = 3 over N = 2 (echo): L = 6: 0.9970, 0.9974, 0.9956, 0.9863 at T = 1, 2, 4, 8; L = 8: 0.9971, 0.9972, 0.9981 at T = 1, 2, 4.
3. The rent does not depend on the wave number: R(y1)/R(q0) at T = 1 is 0.9988 to 1.0026 for L = 8 to 20. Gamma(k)/k^2 grows as 1/k^2 and is not a viscosity.
4. No rate for the mode as a whole (contact off is unchanged: it takes no pulse; `free_N1_*` and `off_N2_L6_enum` are byte-equal to the banked runs apart from the seconds field).
5. The contact rent is not a strict rate: R(T)/T rises 6.9 to 9.7 % from T = 1 to T = 4 at L = 10 to 20 (old 4.1 to 12.1 %), 14.8 % by T = 8 at L = 12 and 19.4 % at L = 10 (old 10.5 % and 23.8 %).

**What moved most: the smallest box.** At L = 4 (V_class = 8) the one-beat rent is 1.64 times the old (0.0673 -> 0.1102; lab frame self part 0.0676 -> 0.1110 at t = 1), and the cross part almost vanishes there (lab-frame total/self at t = 1: 0.824 -> 0.976). The echo rent at L = 4 grows as before for four beats (g(4)/g(1) = 3.462; old 3.657), peaks at T = 8 (0.4784) and falls to 0.3366 at T = 12 (old 0.3749 at T = 8 and 0.3784 at T = 12).

**What moved second: the current handed to the partner.** N = 2, L = 8, exact, uniform current at the recurrence beats: the contact-added self part is -1.803e-3, -4.635e-3, -1.094e-2, -1.811e-2, -2.837e-2, -3.919e-2 at beats 2 to 12 (old -1.846e-3 ... -4.022e-2); the cross part (current found on the partner) is 6.843e-5, 2.543e-4, 5.654e-4, 9.814e-4, 1.491e-3, 2.084e-3 (old 1.466e-4 ... 3.942e-3): about half the old. Total/self at L = 8: 0.962 at beat 2, 0.945 to 0.948 at beats 4 to 12 (old 0.921, 0.896 to 0.900). The collective mode is still not protected. At L = 8 the echo loss still equals the lab-frame loss at the recurrence beats (1.8030e-3 against 1.803e-3 at beat 2; 3.9190e-2 against 3.919e-2 at beat 12).

**Lab frame, `g` self (uniform current), selected beats:**

| N, L | old places | Lean's places |
|---|---|---|
| 2, 4 (exact) | 0.0676 (t=1), 0.1344 (2), 0.2626 (4), 0.4699 (8), 0.5589 (12) | 0.1110, 0.2201, 0.4233, 0.6508, 0.4687 |
| 2, 6 (exact) | 0.0680, 0.0679, 0.0810, 0.1061, 0.1723 (t = 1, 2, 4, 8, 12) | 0.0585, 0.0637, 0.0753, 0.0968, 0.1584 |
| 2, 8 (exact) | 0.0591 (2), 0.0768 (4), 0.1506 (8), 0.2190 (12) | 0.0577, 0.0743, 0.1462, 0.2132 |
| 2, 10 (64 samples) | 0.0552+-0.0032 (2), 0.0601+-0.0012 (4), 0.0643+-0.0013 (8) | 0.0561+-0.0033, 0.0606+-0.0014, 0.0661+-0.0013 |
| 2, 12 (64 samples) | 0.0536+-0.0029 (2), 0.0656+-0.0006 (9), 0.0682+-0.0006 (12) | 0.0572+-0.0028, 0.0656+-0.0006, 0.0688+-0.0006 |
| 3, 6 (32 samples) | 0.0668+-0.0043 (1), 0.0681 (2), 0.0810 (4), 0.1054 (8) | 0.0582+-0.0019, 0.0639, 0.0754, 0.0962 |
| 4, 6 (3 samples) | 0.0675+-0.0006 (1), 0.0678 (2), 0.0811 (4) | 0.0581+-0.0002, 0.0635, 0.0753 |

Per partner in the lab frame, N = 4 over N = 2 at L = 6, beats 1 to 6: 0.9878 to 1.0003 (old 0.9919 to 1.0007). The parity-class check holds at Lean's places: N = 2, L = 4, the full box's contact-added self part is 1/8 of the class value to 7 digits at every beat 1 to 6 (-1.721952e-3 both at beat 1; old -1.051296e-3).

**Section 4's rent, from the echo at T = 1 (full box, N = 2):** Gamma per frame, L = 8: 3.665e-5 -> 3.608e-5; L = 12: 1.105e-5 -> 1.058e-5; L = 20: 2.277e-6 -> 2.237e-6. Mean free path over box side: 1.41e2 (N = 3, L = 4, T = 8) to 4.47e4 (N = 2, L = 20) (old 1.61e2 to 4.39e4): Knudsen regime everywhere. `12 pi / g(1)` = 680 to 702 per half-cell^2 for L = 8 to 20 (old 658 to 690).

**Section 6, link jets (`linkjet.mjs`, through `channels.mjs current`), contact on, beats 1 to 4:** N = 2, L = 4: 3.99730870, 0.00510969, 3.98259850, 0.02026041 -> 3.99056316, 0.00633541, 3.97244699, 0.02493936. N = 2, L = 6: 1.00083682, 4.00165041, 9.00028319, 15.99108189 -> 1.00054590, 4.00071365, 8.99817601, 15.98776340. N = 3, L = 4: 5.99201477, 0.01582893, 5.94873732, 0.06221134 -> 5.97185784, 0.01946565, 5.91864276, 0.07597320. Survival of the aligned state, N = 2, L = 4: 0.99946747, 0.99787974, 0.99526619, 0.99167505 -> 0.99941306, 0.99766503, 0.99479396, 0.99086216. Contact off: 4, 0, 4, 0 / 1, 4, 9, 16 / 6, 0, 6, 0, unchanged. Still a cumulative second moment that grows as t^2 or recurs: no decay rate.

## 2. How it was run

From `conformance/unify/reader_explore/shear-exact/`, Node v22.23.5, `nice -n 19`, at most 2 worker threads, one run at a time, each run under `timeout 118`:
- `bash batch0_places_amend.sh > out_places_amend/batch0.progress` (28.4 s; load average 5.23 6.14 3.91 before). This is a new script: `out/` holds nine runs that `batch1.sh` and `batch2.sh` do not make (`free_N1_L4`, `L6`, `L8`, `free_N1_L4_fullbox`, `off_N2_L6_enum`, `on_N2_L4_enum`, `L6`, `L8`, `on_N2_L4_fullbox_enum`), and `analyse.mjs` reads them. Their arguments come from `out/RUNLOG.txt`; six of them were rerun on the pre-amendment walker kernel and host (`git show HEAD:`, in scratch) and printed their banked JSON key for key, seconds aside.
- `bash batch1_places_amend.sh > out_places_amend/batch1.progress` (512.2 s; load 4.87 5.98 3.92 before).
- `bash batch2_places_amend.sh > out_places_amend/batch2.progress` (292.1 s; load 2.91 3.69 3.64 before).
- `on_N4_L6_phase` (`corr 4 6 6 phase 3 42 2`) hit the 118 s timeout twice (21:42:10 in batch2 at load 2.9; again at 21:50:05 at load 0.99 1.94 2.77). Its three samples take 39 to 40 s each (old run 98.9 s in all). It was then run once without the timeout, same arguments, `nice -n 19`, 2 workers: exit 0, 119.1 s, load 1.56 1.87 2.64 before and 1.88 1.90 2.55 after. Both retries are logged at the end of `out_places_amend/batch2.progress`.
- `node analyse_places_amend.mjs > out_places_amend/ANALYSIS.txt` and `node runlog_places_amend.mjs > out_places_amend/RUNLOG.txt`, after the last run.
- `linkjet.mjs 2 4 4`, `2 6 4`, `3 4 4` > `linkjet_places_amend.txt`; `pulse.mjs` > `pulse_places_amend.txt` (28 s together; load 1.59 1.84 2.52 before). The amendment's item 3.3 lists both.

Copies, and why (banked files unchanged):
- `batch1_places_amend.sh`, `batch2_places_amend.sh`: write `out_places_amend/` in place of `out/` (and `batch2` waits on `out_places_amend/batch1.progress`); the run lines are the banked ones.
- `analyse_places_amend.mjs`, `runlog_places_amend.mjs`: read `out_places_amend/` in place of `out/` (both read fixed paths).
- `analyse.mjs` hard-codes the six-pulse number 0.063574 from the hand formula for one pulse; one pulse takes no schedule, and `pulse.mjs` prints the same value at Lean's places.
- `REPORT.md`'s header sentence "contact after 0-based hops 2, 3, 7, 8, 12, 13" is the old places'. At Lean's places it is "after 0-based hops 1, 2, 6, 7, 11, 12".
